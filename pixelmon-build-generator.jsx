import { useState } from "react";

const SYSTEM_PROMPT = `Você é um especialista em Pixelmon Reforged, um mod de Minecraft que implementa Pokémon com mecânicas fiéis aos jogos principais, mas SEM restrições competitivas de formato (pode usar qualquer combinação).

Quando o usuário informar um Pokémon, você deve gerar EXATAMENTE 3 builds distintas e criativas para ele, seguindo este formato estruturado em JSON:

{
  "pokemon": "Nome do Pokémon",
  "overview": "Breve descrição estratégica geral do Pokémon (2-3 frases)",
  "builds": [
    {
      "name": "Nome temático da build",
      "role": "Papel estratégico (ex: Sweeper Físico, Tanque de Suporte, etc.)",
      "nature": "Nature ideal",
      "natureMint": "Nature Mint correspondente (ex: Jolly Mint)",
      "ability": "Habilidade ideal com breve explicação",
      "item": "Item recomendado",
      "evs": "Distribuição de EVs (ex: 252 Atk / 252 Spe / 4 HP)",
      "ivs": "IVs relevantes",
      "moves": [
        {
          "name": "Nome do Ataque",
          "type": "Tipo",
          "category": "Físico/Especial/Status",
          "pp": 00,
          "power": 00,
          "accuracy": 00,
          "reason": "Por que este ataque foi escolhido e como contribui para a build"
        }
      ],
      "strategy": "Como jogar esta build, combos e sinergias (3-5 frases)"
    }
  ]
}

REGRAS IMPORTANTES:
- Cada build deve ter exatamente 4 movimentos DIFERENTES entre si e entre as builds (sem repetir ataques entre builds sempre que possível)
- Priorize ataques com bom dano, cobertura de tipos, e sinergia com a build
- Nature Mint é o item que muda a Nature no Pixelmon (ex: se a nature ideal é Jolly, o Nature Mint é Jolly Mint)
- Considere o tipo e as estatísticas base do Pokémon
- As 3 builds devem ser RADICALMENTE DIFERENTES em estilo de jogo
- Não repita ataques entre as 3 builds se possível
- Considere moves de setup, stab, cobertura e utilidade
- Responda APENAS com o JSON, sem texto adicional, sem markdown, sem backticks`;

export default function PixelmonBuildGen() {
  const [pokemon, setPokemon] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState(0);

  const typeColors = {
    Normal: "#A8A878", Fire: "#F08030", Water: "#6890F0", Electric: "#F8D030",
    Grass: "#78C850", Ice: "#98D8D8", Fighting: "#C03028", Poison: "#A040A0",
    Ground: "#E0C068", Flying: "#A890F0", Psychic: "#F85888", Bug: "#A8B820",
    Rock: "#B8A038", Ghost: "#705898", Dragon: "#7038F8", Dark: "#705848",
    Steel: "#B8B8D0", Fairy: "#EE99AC",
  };

  const categoryIcons = { Físico: "⚔️", Especial: "✨", Status: "🌀" };

  const generateBuilds = async () => {
    if (!pokemon.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    setActiveTab(0);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 4000,
          system: SYSTEM_PROMPT,
          messages: [{ role: "user", content: `Gere 3 builds completas para: ${pokemon}` }],
        }),
      });

      const data = await response.json();
      const text = data.content?.map(i => i.text || "").join("") || "";
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setResult(parsed);
    } catch (err) {
      setError("Erro ao gerar builds. Verifique o nome do Pokémon e tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const roleColors = [
    { bg: "from-red-900/60 to-orange-900/40", accent: "#FF6B35", border: "border-red-500/30" },
    { bg: "from-blue-900/60 to-cyan-900/40", accent: "#00D4FF", border: "border-blue-500/30" },
    { bg: "from-purple-900/60 to-pink-900/40", accent: "#B44FFF", border: "border-purple-500/30" },
  ];

  return (
    <div style={{ fontFamily: "'Segoe UI', system-ui, sans-serif", background: "linear-gradient(135deg, #0a0a1a 0%, #0d1a2e 50%, #0a0a1a 100%)", minHeight: "100vh", color: "#e8eaf6" }}>
      {/* Animated BG */}
      <div style={{ position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 0 }}>
        {[...Array(12)].map((_, i) => (
          <div key={i} style={{
            position: "absolute",
            borderRadius: "50%",
            background: `radial-gradient(circle, ${["#FF6B3520","#00D4FF15","#B44FFF15","#FFD70015"][i % 4]} 0%, transparent 70%)`,
            width: `${150 + i * 40}px`, height: `${150 + i * 40}px`,
            left: `${(i * 17 + 5) % 100}%`, top: `${(i * 23 + 10) % 100}%`,
            animation: `float ${8 + i * 1.5}s ease-in-out infinite alternate`,
            animationDelay: `${i * 0.7}s`,
          }} />
        ))}
      </div>

      <style>{`
        @keyframes float { from { transform: translateY(0) scale(1); } to { transform: translateY(-30px) scale(1.1); } }
        @keyframes pulse-glow { 0%,100% { box-shadow: 0 0 20px #00D4FF40; } 50% { box-shadow: 0 0 40px #00D4FF80, 0 0 80px #00D4FF30; } }
        @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes slide-up { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes shimmer { 0% { background-position: -200% center; } 100% { background-position: 200% center; } }
        .card-hover { transition: all 0.3s ease; }
        .card-hover:hover { transform: translateY(-4px); }
        .tab-btn { transition: all 0.25s ease; cursor: pointer; border: none; }
        .tab-btn:hover { filter: brightness(1.2); }
        .input-field { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.15); border-radius: 12px; padding: 14px 20px; color: #e8eaf6; font-size: 16px; width: 100%; box-sizing: border-box; outline: none; transition: all 0.3s; }
        .input-field:focus { border-color: #00D4FF; box-shadow: 0 0 20px #00D4FF30; }
        .gen-btn { background: linear-gradient(135deg, #00D4FF, #B44FFF); border: none; border-radius: 12px; padding: 14px 36px; color: white; font-size: 16px; font-weight: 700; cursor: pointer; transition: all 0.3s; letter-spacing: 1px; }
        .gen-btn:hover { transform: scale(1.05); box-shadow: 0 8px 30px #00D4FF50; }
        .gen-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
        .move-card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; padding: 12px 14px; transition: all 0.2s; }
        .move-card:hover { background: rgba(255,255,255,0.07); border-color: rgba(255,255,255,0.2); }
        .stat-badge { background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; padding: 8px 12px; font-size: 13px; }
      `}</style>

      <div style={{ position: "relative", zIndex: 1, maxWidth: 900, margin: "0 auto", padding: "40px 20px" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 16, marginBottom: 12 }}>
            <div style={{ width: 48, height: 48, borderRadius: "50%", background: "linear-gradient(135deg, #FF6B35, #FFD700)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, animation: "spin-slow 12s linear infinite" }}>⚡</div>
            <h1 style={{ margin: 0, fontSize: 36, fontWeight: 900, background: "linear-gradient(90deg, #00D4FF, #B44FFF, #FF6B35, #00D4FF)", backgroundSize: "200%", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", animation: "shimmer 4s linear infinite" }}>
              Pixelmon Build AI
            </h1>
          </div>
          <p style={{ color: "#8892b0", fontSize: 15, margin: 0 }}>Gerador inteligente de builds • Pixelmon Reforged • Sem limites</p>
        </div>

        {/* Input */}
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 20, padding: 28, marginBottom: 32, backdropFilter: "blur(10px)" }}>
          <label style={{ display: "block", marginBottom: 12, fontSize: 14, color: "#8892b0", letterSpacing: 1, textTransform: "uppercase" }}>Nome do Pokémon</label>
          <div style={{ display: "flex", gap: 12 }}>
            <input
              className="input-field"
              placeholder="Ex: Garchomp, Umbreon, Dragonite..."
              value={pokemon}
              onChange={e => setPokemon(e.target.value)}
              onKeyDown={e => e.key === "Enter" && !loading && generateBuilds()}
            />
            <button className="gen-btn" onClick={generateBuilds} disabled={loading || !pokemon.trim()}>
              {loading ? "⏳ Gerando..." : "🎮 GERAR"}
            </button>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div style={{ textAlign: "center", padding: "60px 20px", animation: "slide-up 0.4s ease" }}>
            <div style={{ width: 64, height: 64, borderRadius: "50%", border: "3px solid transparent", borderTop: "3px solid #00D4FF", borderRight: "3px solid #B44FFF", animation: "spin-slow 1s linear infinite", margin: "0 auto 24px" }} />
            <p style={{ color: "#8892b0", fontSize: 16 }}>A IA está calculando os melhores movesets...</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div style={{ background: "rgba(255,59,48,0.1)", border: "1px solid rgba(255,59,48,0.3)", borderRadius: 12, padding: 16, color: "#FF6B6B", textAlign: "center" }}>
            ⚠️ {error}
          </div>
        )}

        {/* Results */}
        {result && (
          <div style={{ animation: "slide-up 0.5s ease" }}>
            {/* Pokemon header */}
            <div style={{ textAlign: "center", marginBottom: 28 }}>
              <h2 style={{ fontSize: 32, fontWeight: 900, margin: "0 0 8px", color: "#FFD700" }}>
                {result.pokemon}
              </h2>
              <p style={{ color: "#8892b0", margin: 0, maxWidth: 600, marginLeft: "auto", marginRight: "auto", lineHeight: 1.6 }}>{result.overview}</p>
            </div>

            {/* Tabs */}
            <div style={{ display: "flex", gap: 8, marginBottom: 20, justifyContent: "center" }}>
              {result.builds.map((build, i) => (
                <button
                  key={i}
                  className="tab-btn"
                  onClick={() => setActiveTab(i)}
                  style={{
                    background: activeTab === i ? `linear-gradient(135deg, ${roleColors[i].accent}40, ${roleColors[i].accent}20)` : "rgba(255,255,255,0.05)",
                    border: `1px solid ${activeTab === i ? roleColors[i].accent : "rgba(255,255,255,0.1)"}`,
                    borderRadius: 10, padding: "10px 20px", color: activeTab === i ? roleColors[i].accent : "#8892b0",
                    fontSize: 13, fontWeight: activeTab === i ? 700 : 400,
                  }}
                >
                  Build {i + 1}: {build.name}
                </button>
              ))}
            </div>

            {/* Active Build */}
            {result.builds[activeTab] && (() => {
              const build = result.builds[activeTab];
              const colors = roleColors[activeTab];
              return (
                <div style={{ background: `linear-gradient(135deg, rgba(10,10,26,0.95), rgba(13,26,46,0.95))`, border: `1px solid ${colors.accent}40`, borderRadius: 20, padding: 28, backdropFilter: "blur(20px)" }}>
                  {/* Build Header */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16, marginBottom: 24 }}>
                    <div>
                      <h3 style={{ margin: "0 0 4px", fontSize: 22, fontWeight: 800, color: colors.accent }}>{build.name}</h3>
                      <span style={{ background: `${colors.accent}25`, border: `1px solid ${colors.accent}50`, borderRadius: 6, padding: "3px 10px", fontSize: 12, color: colors.accent }}>{build.role}</span>
                    </div>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {[
                        { label: "🌿 Nature", value: build.nature },
                        { label: "🍬 Mint", value: build.natureMint },
                        { label: "⚡ Ability", value: build.ability?.split(":")[0] || build.ability },
                        { label: "🎒 Item", value: build.item },
                      ].map((s, i) => (
                        <div key={i} className="stat-badge">
                          <div style={{ fontSize: 11, color: "#8892b0", marginBottom: 2 }}>{s.label}</div>
                          <div style={{ fontSize: 13, fontWeight: 600, color: "#e8eaf6" }}>{s.value}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* EVs/IVs */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 24 }}>
                    {[
                      { label: "📊 EVs", value: build.evs },
                      { label: "🏆 IVs", value: build.ivs },
                    ].map((s, i) => (
                      <div key={i} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: "10px 14px" }}>
                        <span style={{ fontSize: 12, color: "#8892b0" }}>{s.label}: </span>
                        <span style={{ fontSize: 13, fontWeight: 600, color: "#e8eaf6" }}>{s.value}</span>
                      </div>
                    ))}
                  </div>

                  {/* Ability explanation */}
                  {build.ability?.includes(":") && (
                    <div style={{ background: `${colors.accent}10`, border: `1px solid ${colors.accent}25`, borderRadius: 10, padding: "10px 14px", marginBottom: 24 }}>
                      <span style={{ fontSize: 12, color: colors.accent, fontWeight: 700 }}>⚡ ABILITY: </span>
                      <span style={{ fontSize: 13, color: "#c8cce0" }}>{build.ability}</span>
                    </div>
                  )}

                  {/* Moves */}
                  <div style={{ marginBottom: 24 }}>
                    <h4 style={{ margin: "0 0 14px", fontSize: 14, color: "#8892b0", textTransform: "uppercase", letterSpacing: 1 }}>⚔️ Moveset</h4>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                      {build.moves.map((move, i) => (
                        <div key={i} className="move-card">
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                            <span style={{ fontWeight: 700, fontSize: 14, color: "#e8eaf6" }}>{move.name}</span>
                            <span style={{ fontSize: 11 }}>{categoryIcons[move.category] || "💥"}</span>
                          </div>
                          <div style={{ display: "flex", gap: 6, marginBottom: 8, flexWrap: "wrap" }}>
                            <span style={{ background: (typeColors[move.type] || "#888") + "40", border: `1px solid ${typeColors[move.type] || "#888"}60`, borderRadius: 4, padding: "2px 7px", fontSize: 11, color: typeColors[move.type] || "#888", fontWeight: 600 }}>{move.type}</span>
                            {move.power > 0 && <span style={{ background: "rgba(255,107,53,0.15)", border: "1px solid rgba(255,107,53,0.3)", borderRadius: 4, padding: "2px 7px", fontSize: 11, color: "#FF6B35" }}>💥 {move.power}</span>}
                            {move.accuracy && move.accuracy !== 0 && <span style={{ background: "rgba(0,212,255,0.1)", border: "1px solid rgba(0,212,255,0.2)", borderRadius: 4, padding: "2px 7px", fontSize: 11, color: "#00D4FF" }}>🎯 {move.accuracy}%</span>}
                            {move.pp && <span style={{ background: "rgba(180,79,255,0.1)", border: "1px solid rgba(180,79,255,0.2)", borderRadius: 4, padding: "2px 7px", fontSize: 11, color: "#B44FFF" }}>PP {move.pp}</span>}
                          </div>
                          <p style={{ margin: 0, fontSize: 12, color: "#8892b0", lineHeight: 1.5 }}>{move.reason}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Strategy */}
                  <div style={{ background: `linear-gradient(135deg, ${colors.accent}08, transparent)`, border: `1px solid ${colors.accent}20`, borderRadius: 12, padding: 16 }}>
                    <h4 style={{ margin: "0 0 10px", fontSize: 14, color: colors.accent, textTransform: "uppercase", letterSpacing: 1 }}>🧠 Estratégia</h4>
                    <p style={{ margin: 0, fontSize: 14, color: "#c8cce0", lineHeight: 1.7 }}>{build.strategy}</p>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        <p style={{ textAlign: "center", color: "#4a5568", fontSize: 12, marginTop: 40 }}>Pixelmon Build AI • Powered by Claude • Pixelmon Reforged</p>
      </div>
    </div>
  );
}
