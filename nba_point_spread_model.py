# NBA Point Spread Model - AP Research
# Run in Google Colab. Run each section in order (one Colab cell per section).

# ---------- 1. SETUP ----------
# !pip install nba_api        <- remove the # and run this line first in Colab
import pandas as pd, numpy as np, itertools, time
import statsmodels.api as sm
from scipy import stats
import matplotlib.pyplot as plt
from nba_api.stats.endpoints import leaguegamelog

# 2022-23 is only used so the first 10 games of 2023-24 can use last season's stats
SEASONS = ['2022-23', '2023-24', '2024-25', '2025-26', '2026-27']

# ---------- 2. DOWNLOAD BOX SCORES (nba_api) ----------
def get_logs(season, kind):  # kind 'T' = team rows, 'P' = player rows
    df = leaguegamelog.LeagueGameLog(season=season, season_type_all_star='Regular Season',
                                     player_or_team_abbreviation=kind).get_data_frames()[0]
    df['SEASON'] = season
    time.sleep(1)
    return df

teams = pd.concat([get_logs(s, 'T') for s in SEASONS], ignore_index=True)
players = pd.concat([get_logs(s, 'P') for s in SEASONS], ignore_index=True)
teams['GAME_DATE'] = pd.to_datetime(teams['GAME_DATE'])
players['MIN'] = pd.to_numeric(players['MIN'], errors='coerce').fillna(0)

# ---------- 3. STATS FOR EACH GAME ----------
teams['OPP_PTS'] = teams['PTS'] - teams['PLUS_MINUS']
teams['POSS'] = teams['FGA'] + 0.44 * teams['FTA'] - teams['OREB'] + teams['TOV']   # Kubatko et al. (2007)
teams['NET'] = 100 * (teams['PTS'] - teams['OPP_PTS']) / teams['POSS']
teams = teams.sort_values(['TEAM_ABBREVIATION', 'GAME_DATE']).reset_index(drop=True)
g = teams.groupby(['TEAM_ABBREVIATION', 'SEASON'])

# shift(1) = only use games BEFORE this one (no leakage)
teams['GAME_NUM'] = g.cumcount()
teams['NET_PRE'] = g['NET'].transform(lambda x: x.shift(1).expanding().mean())
teams['PACE_PRE'] = g['POSS'].transform(lambda x: x.shift(1).expanding().mean())
teams['LAST10_PRE'] = g['NET'].transform(lambda x: x.shift(1).rolling(10, min_periods=1).mean())
teams['REST'] = g['GAME_DATE'].diff().dt.days.fillna(3)
teams['B2B'] = (teams['REST'] == 1).astype(int)

# First 10 games of a season -> use the team's stats from last season
full = teams.groupby(['TEAM_ABBREVIATION', 'SEASON']).agg(NET_FULL=('NET', 'mean'), PACE_FULL=('POSS', 'mean')).reset_index()
full['SEASON'] = full['SEASON'].map(lambda s: SEASONS[SEASONS.index(s) + 1] if SEASONS.index(s) + 1 < len(SEASONS) else None)
teams = teams.merge(full, on=['TEAM_ABBREVIATION', 'SEASON'], how='left')
early = teams['GAME_NUM'] < 10
teams.loc[early, 'NET_PRE'] = teams.loc[early, 'NET_FULL']
teams.loc[early, 'PACE_PRE'] = teams.loc[early, 'PACE_FULL']
teams.loc[early, 'LAST10_PRE'] = teams.loc[early, 'NET_FULL']

# Top-3 players out: top 3 by minutes in the team's last 10 games, how many didn't play today
played = players[players['MIN'] > 0].groupby(['TEAM_ABBREVIATION', 'GAME_ID'])['PLAYER_ID'].apply(set).to_dict()
by_team = {t: df for t, df in players.groupby('TEAM_ABBREVIATION')}
top3_out = {}
for (team, season), grp in teams.sort_values('GAME_DATE').groupby(['TEAM_ABBREVIATION', 'SEASON']):
    ids = list(grp['GAME_ID'])
    for i, gid in enumerate(ids):
        prev = ids[max(0, i - 10):i]
        p = by_team[team][by_team[team]['GAME_ID'].isin(prev)]
        top3 = p.groupby('PLAYER_ID')['MIN'].sum().nlargest(3).index
        top3_out[(team, gid)] = sum(pid not in played.get((team, gid), set()) for pid in top3)
teams['TOP3_OUT'] = [top3_out[(t, gid)] for t, gid in zip(teams['TEAM_ABBREVIATION'], teams['GAME_ID'])]

# ---------- 4. ONE ROW PER GAME (home minus away) ----------
teams['HOME'] = teams['MATCHUP'].str.contains('vs.')
FEATURES = ['NET_PRE', 'PACE_PRE', 'REST', 'B2B', 'LAST10_PRE', 'TOP3_OUT']
cols = ['GAME_ID', 'SEASON', 'GAME_DATE', 'TEAM_ABBREVIATION', 'PTS'] + FEATURES
home = teams[teams['HOME']][cols]
away = teams[~teams['HOME']][cols].drop(columns=['SEASON', 'GAME_DATE'])
games = home.merge(away, on='GAME_ID', suffixes=('_H', '_A'))
games['MARGIN'] = games['PTS_H'] - games['PTS_A']
DIFFS = []
for f in FEATURES:
    games[f + '_DIFF'] = games[f + '_H'] - games[f + '_A']
    DIFFS.append(f + '_DIFF')
games = games[games['SEASON'] != '2022-23']

# ---------- 5. ADD CLOSING LINES (BigDataBall) ----------
# Make odds.csv from BigDataBall with 3 columns:
#   GAME_DATE (like 2024-01-15), HOME_TEAM (3-letter code like BOS), HOME_SPREAD (home closing spread, -5.5 = home favored by 5.5)
odds = pd.read_csv('odds.csv')
odds['GAME_DATE'] = pd.to_datetime(odds['GAME_DATE'])
games = games.merge(odds, left_on=['GAME_DATE', 'TEAM_ABBREVIATION_H'], right_on=['GAME_DATE', 'HOME_TEAM'], how='left')
print('Games with no closing line (removed):', games['HOME_SPREAD'].isna().sum())
games = games.dropna(subset=['HOME_SPREAD'] + DIFFS)
games['LINE_PRED'] = -games['HOME_SPREAD']   # line's predicted home margin
games.to_csv('cleaned_data.csv', index=False)  # for the appendix

# 50 random games to check against Basketball-Reference
print(games.sample(50, random_state=1)[['GAME_DATE', 'TEAM_ABBREVIATION_H', 'TEAM_ABBREVIATION_A', 'PTS_H', 'PTS_A']])

# ---------- 6. SPLIT ----------
train = games[games['SEASON'].isin(['2023-24', '2024-25'])]
val = games[games['SEASON'] == '2025-26']
test = games[(games['SEASON'] == '2026-27') & (games['GAME_DATE'] <= '2027-03-15')].copy()

def fit(data, feats):
    return sm.OLS(data['MARGIN'], sm.add_constant(data[feats])).fit()

def predict(model, data, feats):
    return model.predict(sm.add_constant(data[feats], has_constant='add'))

mae = lambda e: np.mean(np.abs(e))
rmse = lambda e: np.sqrt(np.mean(e ** 2))

# ---------- 7. PICK BEST STATS ON 2025-26 (validation) ----------
results = []
for k in range(1, len(DIFFS) + 1):
    for combo in itertools.combinations(DIFFS, k):
        m = fit(train, list(combo))
        results.append((mae(val['MARGIN'] - predict(m, val, list(combo))), combo))
results.sort()
for r in results[:5]:
    print(round(r[0], 2), r[1])
BEST = list(results[0][1])
print('Best stats:', BEST)

# ---------- 8. LOCK THE MODEL (retrain on all 3 seasons) ----------
final = fit(pd.concat([train, val]), BEST)
print(final.summary())
# STOP HERE. Do not change anything above this line after you run section 9.

# ---------- 9. TEST ON 2026-27 ----------
test['MODEL_PRED'] = predict(final, test, BEST)
model_err = test['MARGIN'] - test['MODEL_PRED']
line_err = test['MARGIN'] - test['LINE_PRED']
t, p = stats.ttest_rel(np.abs(model_err), np.abs(line_err))

cover = test['MARGIN'] + test['HOME_SPREAD']          # > 0 means home covered
pick_home = test['MODEL_PRED'] > test['LINE_PRED']
no_push = cover != 0
wins = ((pick_home & (cover > 0)) | (~pick_home & (cover < 0)))[no_push]

print('Test games:', len(test))
print(pd.DataFrame({'MAE': [mae(model_err), mae(line_err)], 'RMSE': [rmse(model_err), rmse(line_err)]},
                   index=['My model', 'Closing line']).round(2))
print('Paired t-test: t =', round(t, 3), ' p =', round(p, 4), '(significant)' if p < 0.05 else '(not significant)')
print('Win rate vs spread:', round(wins.mean() * 100, 2), '%  (break-even 52.38%)')

# ---------- 10. BAR CHART ----------
x = np.arange(2)
plt.bar(x - 0.2, [mae(model_err), rmse(model_err)], 0.4, label='My model')
plt.bar(x + 0.2, [mae(line_err), rmse(line_err)], 0.4, label='Closing line')
plt.xticks(x, ['MAE', 'RMSE']); plt.ylabel('Points'); plt.title('Model vs Closing Line (2026-27)')
plt.legend(); plt.show()
