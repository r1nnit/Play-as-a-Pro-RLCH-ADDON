// Play as a Pro - main process part (runs once when RLC Hub Addon Manager starts).
// In a new player career, you can start as one of the pros of your club instead of a player made up for you.
// The game builds the career as usual; then the pro picked on the new-career screen becomes you
// (the game's own "isUser" flag and state.userPlayerId), and the made-up player leaves the world.

function fold(s) {
  return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

// Turn a new player career into one where you are `proName`, a pro of your club.
function becomePro(engine, st, proName, welcomeBody) {
  if (!st || st.mode !== "player") return { ok: false, why: "not a player career" };
  const team = engine.teamById(st, st.userTeamId);
  const made = engine.playerById(st, st.userPlayerId);
  const key = fold(proName);
  const pro = (st.players || []).find((p) => p && p !== made && p.teamId === st.userTeamId && !p.retired && fold(p.name) === key);
  if (!team || !made || !pro) return { ok: false, why: "pro not found on your club" };

  // The pro becomes you: his name, rating, age, nation, contract, followers and stats stay his.
  pro.isUser = true;
  if (made.econ && !pro.econ) pro.econ = made.econ;

  // The player the game made up for you leaves the world, with the news about his first deal.
  st.players = st.players.filter((p) => p !== made);
  team.playerIds = team.playerIds.filter((id) => id !== made.id);
  team.lineup = (team.lineup || []).filter((id) => id !== made.id);
  for (const id of team.playerIds) {
    if (team.lineup.length >= 3) break;
    if (team.lineup.indexOf(id) < 0) team.lineup.push(id);
  }
  if (Array.isArray(st.headlines)) st.headlines = st.headlines.filter((h) => !h || h.playerId !== made.id);
  st.userPlayerId = pro.id;

  // The coach's welcome: in his three or on the bench, as the game decides it.
  try {
    const w = (st.inbox || []).find((m) => m && m.type === "welcome");
    if (w && typeof welcomeBody === "function") w.body = welcomeBody(st, engine.managerPick(st).includes(pro.id));
  } catch (e) { /* keep the game's text */ }
  return { ok: true, pro, madeId: made.id };
}

module.exports = function (hub) {
  const engine = hub.engine;
  let pending = null; // { club, name } picked on the new-career screen, before the save exists

  hub.action("set-pro", (payload) => {
    pending = payload && payload.name ? { club: String(payload.club || ""), name: String(payload.name) } : null;
    return { save: false, pro: pending };
  });

  const orig = engine.generateLeague;
  engine.generateLeague = function (opts) {
    const st = orig.apply(this, arguments);
    const pick = pending;
    pending = null;
    try {
      if (pick && st && st.mode === "player" && (!pick.club || !opts || fold(opts.teamName) === fold(pick.club))) {
        let welcome = null;
        try { welcome = hub.get("league", "welcomeBody"); } catch (e) { welcome = null; }
        const r = becomePro(engine, st, pick.name, welcome);
        if (r.ok) {
          try { hub.data(st).pro = { name: r.pro.name, since: st.currentDate || null }; } catch (e) { /* data is optional */ }
          hub.log("new career as " + r.pro.name + " (" + (engine.teamById(st, st.userTeamId) || {}).name + ")");
        } else {
          hub.log("could not start as " + pick.name + ": " + r.why + " - kept the new player");
        }
      }
    } catch (err) {
      hub.log("play as a pro: " + (err && err.message));
    }
    return st;
  };

  // The game window asks for this once it has put the pro's photo on your profile, so it is never done twice
  // (if you remove or change the picture later, it stays your choice).
  hub.action("avatar-done", (payload, state) => {
    const d = hub.data(state);
    if (d.pro) d.pro.avatar = true;
    return { done: true };
  });

  hub.onSnapshot((snap, state) => {
    const d = hub.data(state);
    snap.playAsPro = d.pro ? { name: d.pro.name, avatar: !!d.pro.avatar } : null;
  });

  hub.log("ready");
};

module.exports.becomePro = becomePro;
module.exports.fold = fold;
