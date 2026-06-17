import { useState, useEffect, useRef } from "react";

const WORKERS = [
  {
    id: "orchestrator",
    name: "Алекс",
    role: "Оркестратор",
    emoji: "🎯",
    color: "#7F77DD",
    bg: "#EEEDFE",
    desc: "Принимает ваши задачи, раздаёт команде",
    status: "online",
    tasks: 3,
  },
  {
    id: "listings",
    name: "Карина",
    role: "Менеджер карточек",
    emoji: "📦",
    color: "#1D9E75",
    bg: "#E1F5EE",
    desc: "Создаёт и ведёт карточки товаров WB и Ozon",
    status: "working",
    tasks: 2,
  },
  {
    id: "seo",
    name: "Марк",
    role: "SEO-копирайтер",
    emoji: "✍️",
    color: "#185FA5",
    bg: "#E6F1FB",
    desc: "Пишет заголовки, описания, ключевые слова",
    status: "working",
    tasks: 1,
  },
  {
    id: "designer",
    name: "Соня",
    role: "Дизайнер",
    emoji: "🎨",
    color: "#D4537E",
    bg: "#FBEAF0",
    desc: "Инфографика, главные фото, рекламные креативы",
    status: "idle",
    tasks: 0,
  },
  {
    id: "ads",
    name: "Даниил",
    role: "Маркетолог",
    emoji: "📊",
    color: "#BA7517",
    bg: "#FAEEDA",
    desc: "Реклама WB и Ozon: ставки, ДРР, анализ кампаний",
    status: "online",
    tasks: 1,
  },
  {
    id: "analyst",
    name: "Вера",
    role: "Аналитик",
    emoji: "🔍",
    color: "#3B6D11",
    bg: "#EAF3DE",
    desc: "Продажи, юнит-экономика, конкуренты, отчёты",
    status: "working",
    tasks: 2,
  },
  {
    id: "dev",
    name: "Кирилл",
    role: "Программист",
    emoji: "💻",
    color: "#534AB7",
    bg: "#EEEDFE",
    desc: "API-интеграции, автоматизации, скрипты",
    status: "idle",
    tasks: 0,
  },
  {
    id: "qa",
    name: "Тоня",
    role: "QA / Тестировщик",
    emoji: "✅",
    color: "#0F6E56",
    bg: "#E1F5EE",
    desc: "Проверяет всё до публикации — карточки, код, тексты",
    status: "online",
    tasks: 1,
  },
  {
    id: "support",
    name: "Лена",
    role: "Поддержка / Отзывы",
    emoji: "💬",
    color: "#993C1D",
    bg: "#FAECE7",
    desc: "Отвечает на вопросы и отзывы покупателей",
    status: "working",
    tasks: 4,
  },
  {
    id: "finance",
    name: "Игорь",
    role: "Финансист",
    emoji: "💰",
    color: "#888780",
    bg: "#F1EFE8",
    desc: "Юнит-экономика, маржа, план поставок",
    status: "idle",
    tasks: 0,
  },
];

const TASK_LOG = [
  { id: 1, worker: "Вера", role: "Аналитик", text: "Утренний отчёт по продажам WB+Ozon готов", time: "09:01", status: "done", detail: "Выручка вчера: WB 48 200 ₽, Ozon 21 700 ₽. Топ-товар: артикул #7821. Упали остатки по 3 позициям — передала Карине." },
  { id: 2, worker: "Карина", role: "Менеджер карточек", text: "Обновила остатки по 3 позициям", time: "09:04", status: "done", detail: "Позиции #3310, #3311, #3312 — остатки обновлены через Ozon API. WB — ждёт подтверждения API-записи." },
  { id: 3, worker: "Даниил", role: "Маркетолог", text: "ДРР по кампании #А44 вырос до 24% — предлагаю снизить ставку", time: "09:10", status: "pending", detail: "Кампания #А44 (WB): ДРР 24% против целевых 18%. Рекомендую снизить ставку с 180₽ до 140₽. Нажмите «Одобрить» чтобы применить." },
  { id: 4, worker: "Лена", role: "Поддержка", text: "Подготовила 6 ответов на отзывы", time: "09:15", status: "pending", detail: "4 положительных (стандартные благодарности) и 2 негативных с предложением решения. Проверьте и одобрите публикацию." },
  { id: 5, worker: "Марк", role: "SEO-копирайтер", text: "Готов заголовок и описание для нового товара", time: "09:22", status: "review", detail: "Заголовок: «Термокружка 450мл с крышкой — сохраняет тепло 8 часов». Описание: 800 символов с ключами. Передаю Тоне на QA." },
  { id: 6, worker: "Тоня", role: "QA", text: "Текст Марка прошёл проверку, готов к загрузке", time: "09:28", status: "done", detail: "Проверено: ключи естественные, лимиты соблюдены, нет запрещённых слов, читабельно. Статус — готово к публикации." },
];

const STATUS_MAP = {
  online: { label: "онлайн", color: "#1D9E75", dot: "#1D9E75" },
  working: { label: "работает", color: "#185FA5", dot: "#378ADD" },
  idle: { label: "свободен", color: "#888780", dot: "#B4B2A9" },
};

const TASK_STATUS = {
  done: { label: "Готово", bg: "#EAF3DE", color: "#27500A" },
  pending: { label: "Ждёт вас", bg: "#FAEEDA", color: "#633806" },
  review: { label: "На проверке", bg: "#E6F1FB", color: "#0C447C" },
};

export default function VirtualOffice() {
  const [activeTab, setActiveTab] = useState("office");
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [expandedTask, setExpandedTask] = useState(null);
  const [tasks, setTasks] = useState(TASK_LOG);
  const [newTask, setNewTask] = useState("");
  const [chatMsg, setChatMsg] = useState("");
  const [chatHistory, setChatHistory] = useState([
    { from: "alex", text: "Доброе утро! Вера уже прислала отчёт по продажам, Даниил просит одобрить снижение ставки. Что ещё добавить в план на сегодня?" },
  ]);
  const [sending, setSending] = useState(false);
  const chatRef = useRef(null);
  const [toast, setToast] = useState(null);

  const onlineCount = WORKERS.filter(w => w.status !== "idle").length;
  const pendingCount = tasks.filter(t => t.status === "pending").length;

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [chatHistory]);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }

  async function handleSendTask() {
    if (!newTask.trim()) return;
    const txt = newTask.trim();
    setNewTask("");
    setTasks(prev => [{
      id: Date.now(),
      worker: "Алекс",
      role: "Оркестратор",
      text: `Принял задачу: «${txt}»`,
      time: new Date().toLocaleTimeString("ru", { hour: "2-digit", minute: "2-digit" }),
      status: "review",
      detail: `Задача передана в работу. Алекс распределит по нужным специалистам.`,
    }, ...prev]);
    showToast("Задача принята — Алекс уже раздаёт её команде");
  }

  async function handleApprove(taskId) {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: "done" } : t));
    showToast("Одобрено и выполнено ✓");
    setExpandedTask(null);
  }

  async function handleChat() {
    if (!chatMsg.trim() || sending) return;
    const msg = chatMsg.trim();
    setChatMsg("");
    setChatHistory(prev => [...prev, { from: "user", text: msg }]);
    setSending(true);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          system: `Ты — Алекс, оркестратор виртуального офиса электронной коммерции. Ты управляешь командой ИИ-работников для маркетплейсов Wildberries и Ozon. Твои коллеги: Карина (карточки), Марк (SEO), Соня (дизайн), Даниил (реклама), Вера (аналитика), Кирилл (программист), Тоня (QA), Лена (поддержка/отзывы), Игорь (финансы). Отвечай кратко, по-деловому, как живой руководитель команды. Говори от первого лица. Если пользователь даёт задачу — скажи, кому её передашь и что тот сделает. Отвечай на русском.`,
          messages: [{ role: "user", content: msg }],
        }),
      });
      const data = await response.json();
      const reply = data.content?.[0]?.text || "Принял, работаем.";
      setChatHistory(prev => [...prev, { from: "alex", text: reply }]);
    } catch {
      setChatHistory(prev => [...prev, { from: "alex", text: "Связь прервалась, повторите." }]);
    }
    setSending(false);
  }

  const worker = selectedWorker ? WORKERS.find(w => w.id === selectedWorker) : null;

  return (
    <div style={{ fontFamily: "var(--font-sans)", padding: "0 0 2rem", position: "relative" }}>

      {toast && (
        <div style={{ position: "fixed", top: 16, left: "50%", transform: "translateX(-50%)", background: "#1D9E75", color: "#fff", padding: "8px 20px", borderRadius: 20, fontSize: 13, zIndex: 999, pointerEvents: "none", whiteSpace: "nowrap" }}>
          {toast}
        </div>
      )}

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1.25rem 0 1rem", borderBottom: "0.5px solid var(--color-border-tertiary)", marginBottom: "1rem" }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 500, color: "var(--color-text-primary)" }}>Виртуальный офис</div>
          <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginTop: 2 }}>
            <span style={{ color: "#1D9E75", fontWeight: 500 }}>{onlineCount}</span> из {WORKERS.length} работают · <span style={{ color: "#BA7517", fontWeight: 500 }}>{pendingCount}</span> ждут вашего ответа
          </div>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {["office", "tasks", "chat"].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{ fontSize: 12, padding: "5px 12px", borderRadius: 20, border: "0.5px solid var(--color-border-secondary)", cursor: "pointer", background: activeTab === tab ? "var(--color-text-primary)" : "transparent", color: activeTab === tab ? "var(--color-background-primary)" : "var(--color-text-secondary)", fontFamily: "var(--font-sans)" }}>
              {tab === "office" ? "Офис" : tab === "tasks" ? `Задачи ${pendingCount > 0 ? `(${pendingCount})` : ""}` : "Чат с Алексом"}
            </button>
          ))}
        </div>
      </div>

      {/* OFFICE TAB */}
      {activeTab === "office" && (
        <div>
          {!selectedWorker ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 10 }}>
              {WORKERS.map(w => (
                <div key={w.id} onClick={() => setSelectedWorker(w.id)} style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "14px 14px 12px", cursor: "pointer", transition: "border-color 0.15s" }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = "var(--color-border-secondary)"}
                  onMouseLeave={e => e.currentTarget.style.borderColor = "var(--color-border-tertiary)"}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                    <div style={{ width: 36, height: 36, borderRadius: "50%", background: w.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>{w.emoji}</div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500, color: "var(--color-text-primary)" }}>{w.name}</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <div style={{ width: 6, height: 6, borderRadius: "50%", background: STATUS_MAP[w.status].dot, flexShrink: 0 }} />
                        <span style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{STATUS_MAP[w.status].label}</span>
                      </div>
                    </div>
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 500, color: w.color, marginBottom: 4 }}>{w.role}</div>
                  <div style={{ fontSize: 11, color: "var(--color-text-secondary)", lineHeight: 1.4 }}>{w.desc}</div>
                  {w.tasks > 0 && (
                    <div style={{ marginTop: 8, fontSize: 11, background: w.bg, color: w.color, padding: "2px 8px", borderRadius: 20, display: "inline-block" }}>
                      {w.tasks} задач{w.tasks === 1 ? "а" : w.tasks < 5 ? "и" : ""}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div>
              <button onClick={() => setSelectedWorker(null)} style={{ fontSize: 12, color: "var(--color-text-secondary)", background: "none", border: "none", cursor: "pointer", padding: "0 0 12px", fontFamily: "var(--font-sans)" }}>
                ← Все сотрудники
              </button>
              <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "1.25rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                  <div style={{ width: 52, height: 52, borderRadius: "50%", background: worker.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>{worker.emoji}</div>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 500 }}>{worker.name}</div>
                    <div style={{ fontSize: 12, color: worker.color, fontWeight: 500 }}>{worker.role}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 2 }}>
                      <div style={{ width: 7, height: 7, borderRadius: "50%", background: STATUS_MAP[worker.status].dot }} />
                      <span style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{STATUS_MAP[worker.status].label}</span>
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: 13, color: "var(--color-text-secondary)", lineHeight: 1.6, marginBottom: 14, paddingBottom: 14, borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                  {worker.desc}
                </div>
                <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 8 }}>Последние задачи</div>
                {tasks.filter(t => t.worker === worker.name).length === 0 && (
                  <div style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>Нет активных задач</div>
                )}
                {tasks.filter(t => t.worker === worker.name).map(t => (
                  <div key={t.id} style={{ padding: "8px 10px", background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)", marginBottom: 6, fontSize: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ color: "var(--color-text-primary)" }}>{t.text}</span>
                      <span style={{ fontSize: 11, background: TASK_STATUS[t.status].bg, color: TASK_STATUS[t.status].color, padding: "2px 7px", borderRadius: 10, flexShrink: 0, marginLeft: 8 }}>{TASK_STATUS[t.status].label}</span>
                    </div>
                  </div>
                ))}
                <button onClick={() => { setActiveTab("chat"); setSelectedWorker(null); }} style={{ marginTop: 10, fontSize: 12, padding: "6px 14px", borderRadius: "var(--border-radius-md)", border: "0.5px solid var(--color-border-secondary)", background: "transparent", cursor: "pointer", color: "var(--color-text-primary)", fontFamily: "var(--font-sans)" }}>
                  Поставить задачу через Алекса ↗
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TASKS TAB */}
      {activeTab === "tasks" && (
        <div>
          {/* New task input */}
          <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
            <input value={newTask} onChange={e => setNewTask(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSendTask()} placeholder="Поставить задачу команде... (Enter)" style={{ flex: 1, fontSize: 13, padding: "8px 12px", borderRadius: "var(--border-radius-md)", border: "0.5px solid var(--color-border-secondary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)", fontFamily: "var(--font-sans)" }} />
            <button onClick={handleSendTask} style={{ fontSize: 13, padding: "8px 16px", borderRadius: "var(--border-radius-md)", border: "0.5px solid var(--color-border-secondary)", background: "transparent", cursor: "pointer", color: "var(--color-text-primary)", fontFamily: "var(--font-sans)" }}>
              Отправить
            </button>
          </div>

          {tasks.map(t => (
            <div key={t.id} style={{ marginBottom: 8 }}>
              <div onClick={() => setExpandedTask(expandedTask === t.id ? null : t.id)} style={{ background: "var(--color-background-primary)", border: `0.5px solid ${t.status === "pending" ? "#EF9F27" : "var(--color-border-tertiary)"}`, borderRadius: "var(--border-radius-lg)", padding: "10px 14px", cursor: "pointer" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 11, color: "var(--color-text-secondary)", marginBottom: 3 }}>
                      {t.worker} · {t.role} · {t.time}
                    </div>
                    <div style={{ fontSize: 13, color: "var(--color-text-primary)" }}>{t.text}</div>
                  </div>
                  <span style={{ fontSize: 11, background: TASK_STATUS[t.status].bg, color: TASK_STATUS[t.status].color, padding: "2px 8px", borderRadius: 10, flexShrink: 0, whiteSpace: "nowrap" }}>
                    {TASK_STATUS[t.status].label}
                  </span>
                </div>
              </div>
              {expandedTask === t.id && (
                <div style={{ background: "var(--color-background-secondary)", borderRadius: "0 0 var(--border-radius-lg) var(--border-radius-lg)", border: "0.5px solid var(--color-border-tertiary)", borderTop: "none", padding: "10px 14px" }}>
                  <div style={{ fontSize: 12, color: "var(--color-text-secondary)", lineHeight: 1.6, marginBottom: t.status === "pending" ? 10 : 0 }}>{t.detail}</div>
                  {t.status === "pending" && (
                    <div style={{ display: "flex", gap: 8 }}>
                      <button onClick={() => handleApprove(t.id)} style={{ fontSize: 12, padding: "5px 14px", borderRadius: "var(--border-radius-md)", border: "none", background: "#1D9E75", color: "#fff", cursor: "pointer", fontFamily: "var(--font-sans)" }}>
                        Одобрить
                      </button>
                      <button onClick={() => setExpandedTask(null)} style={{ fontSize: 12, padding: "5px 14px", borderRadius: "var(--border-radius-md)", border: "0.5px solid var(--color-border-secondary)", background: "transparent", cursor: "pointer", color: "var(--color-text-secondary)", fontFamily: "var(--font-sans)" }}>
                        Пропустить
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* CHAT TAB */}
      {activeTab === "chat" && (
        <div style={{ display: "flex", flexDirection: "column", height: 480 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#EEEDFE", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🎯</div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 500 }}>Алекс — Оркестратор</div>
              <div style={{ fontSize: 11, color: "#1D9E75" }}>онлайн</div>
            </div>
          </div>
          <div ref={chatRef} style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 8, marginBottom: 12, paddingRight: 4 }}>
            {chatHistory.map((m, i) => (
              <div key={i} style={{ display: "flex", justifyContent: m.from === "user" ? "flex-end" : "flex-start" }}>
                <div style={{ maxWidth: "75%", padding: "8px 12px", borderRadius: m.from === "user" ? "12px 12px 2px 12px" : "12px 12px 12px 2px", background: m.from === "user" ? "#7F77DD" : "var(--color-background-primary)", color: m.from === "user" ? "#fff" : "var(--color-text-primary)", fontSize: 13, lineHeight: 1.5, border: m.from === "user" ? "none" : "0.5px solid var(--color-border-tertiary)" }}>
                  {m.text}
                </div>
              </div>
            ))}
            {sending && (
              <div style={{ display: "flex", justifyContent: "flex-start" }}>
                <div style={{ padding: "8px 14px", borderRadius: "12px 12px 12px 2px", background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", fontSize: 13, color: "var(--color-text-secondary)" }}>
                  печатает...
                </div>
              </div>
            )}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <input value={chatMsg} onChange={e => setChatMsg(e.target.value)} onKeyDown={e => e.key === "Enter" && handleChat()} placeholder="Написать Алексу..." disabled={sending} style={{ flex: 1, fontSize: 13, padding: "8px 12px", borderRadius: "var(--border-radius-md)", border: "0.5px solid var(--color-border-secondary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)", fontFamily: "var(--font-sans)" }} />
            <button onClick={handleChat} disabled={sending} style={{ fontSize: 13, padding: "8px 16px", borderRadius: "var(--border-radius-md)", border: "none", background: "#7F77DD", color: "#fff", cursor: sending ? "not-allowed" : "pointer", opacity: sending ? 0.6 : 1, fontFamily: "var(--font-sans)" }}>
              →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
