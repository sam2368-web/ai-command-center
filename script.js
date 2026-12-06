
const question = document.getElementById("question");
const sendBtn = document.getElementById("sendBtn");
const results = document.getElementById("results");
const message = document.getElementById("message");
const historyBox = document.getElementById("history");
const clearHistory = document.getElementById("clearHistory");

const aiTeam = ["ChatGPT", "Gemini", "Claude"];

let history = [];

try {
  history = JSON.parse(
    localStorage.getItem("aiTeamHistory") || "[]"
  );

  if (!Array.isArray(history)) history = [];
} catch {
  history = [];
}

function saveHistory() {
  try {
    localStorage.setItem(
      "aiTeamHistory",
      JSON.stringify(history)
    );
  } catch {
    message.textContent = "Could not save history.";
  }
}

function renderHistory() {
  historyBox.replaceChildren();

  if (history.length === 0) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = "No saved chats yet.";
    historyBox.appendChild(empty);
    return;
  }

  history.slice().reverse().forEach(item => {
    const card = document.createElement("div");
    card.className = "result-card";

    const title = document.createElement("p");
    title.textContent = item.question;

    const date = document.createElement("small");
    date.textContent = new Date(item.date).toLocaleString();

    const open = document.createElement("button");
    open.textContent = "Open Question";

    open.addEventListener("click", () => {
      question.value = item.question;
      generatePrompts();
      message.textContent = "Previous question loaded.";
    });

    card.append(title, date, open);
    historyBox.appendChild(card);
  });
}

function generatePrompts() {
  const task = question.value.trim();

  if (!task) {
    message.textContent = "Please enter a question first.";
    return;
  }

  results.replaceChildren();
  message.textContent = "Your AI team is ready!";

  if (!history.some(item => item.question === task)) {
    history.push({
      question: task,
      date: new Date().toISOString()
    });

    history = history.slice(-30);
    saveHistory();
    renderHistory();
  }

  aiTeam.forEach(ai => {
    const prompt = `You are part of my AI team.

My task:
${task}

Give a clear, accurate and useful answer.
Explain your reasoning and mention uncertainty.`;

    const card = document.createElement("div");
    card.className = "result-card";

    const heading = document.createElement("h3");
    heading.textContent = ai + " - Response";

    const copy = document.createElement("button");
    copy.textContent = "Copy AI Prompt";

    const answer = document.createElement("textarea");
    answer.placeholder = "Paste " + ai + "'s answer here...";
    answer.dataset.ai = ai;

    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(prompt);
        copy.textContent = "Copied!";
      } catch {
        message.textContent = "Copy failed. Try Chrome.";
      }
    });

    card.append(heading, copy, answer);
    results.appendChild(card);
  });

  const compare = document.createElement("button");
  compare.textContent = "Compare All AI Answers →";

  compare.addEventListener("click", async () => {
    const answers = [
      ...results.querySelectorAll("textarea")
    ]
      .map(box =>
        `${box.dataset.ai} Answer:\n${box.value.trim()}`
      )
      .filter(item => !item.endsWith("Answer:\n"));

    if (answers.length < 2) {
      message.textContent = "Enter at least 2 AI answers.";
      return;
    }

    const finalPrompt = `
You are the chief analyst of my AI team.

Original question:
${question.value}

AI responses:

${answers.join("\n\n----------------\n\n")}

Compare the responses:
1. Find common points.
2. Identify differences.
3. Identify possible mistakes.
4. Explain which answer is best supported.
5. Give one combined final answer.

Do not assume the majority answer is automatically correct.
`;

    try {
      await navigator.clipboard.writeText(finalPrompt);
      message.textContent =
        "Comparison prompt copied successfully!";
      compare.textContent = "Copied ✓";
    } catch {
      message.textContent = "Could not copy comparison prompt.";
    }
  });

  results.appendChild(compare);
}

sendBtn.addEventListener("click", generatePrompts);

clearHistory.addEventListener("click", () => {
  if (!confirm("Delete all saved chat history?")) return;

  history = [];
  saveHistory();
  renderHistory();
  message.textContent = "History cleared.";
});

renderHistory();
