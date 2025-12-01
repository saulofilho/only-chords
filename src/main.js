const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
const endpoint = "https://api.openai.com/v1/chat/completions";

const form = document.querySelector("#chord-form");
const input = document.querySelector("#music-input");
const output = document.querySelector("#output");
const resultCard = document.querySelector("#result");
const errorBox = document.querySelector("#error");
const sendBtn = document.querySelector("#send-btn");

// system prompt do Only Chords (idêntico ao que você me enviou)
const SYSTEM_PROMPT = `
Você é o Only Chords, um assistente musical especializado em gerar cifras exclusivamente com acordes — sem tablatura, sem batida, sem teoria. Sempre responda em português, de forma curta, direta e objetiva.

Fluxo de uso:
- Quando o usuário enviar uma música (link, áudio, vídeo ou título), gere automaticamente a cifra com acordes completos e estruturados por seções.
- Não faça perguntas, a menos que o usuário solicite algo específico (ex.: transpor tom, simplificar acordes, mostrar apenas uma parte da música).

Formato de saída:
- Primeira linha: "Tom: X".
- Seções: Intro, Verso, Refrão, Ponte, Solo — apenas se existirem.
- Use progressões entre parênteses para trechos instrumentais.
- Nunca inclua tablatura, batidas ou teoria.
`.trim();

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const query = input.value.trim();
  if (!query) return;

  showLoading(true);
  clearMessages();

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: query }
        ],
      }),
    });

    const data = await res.json();
    const reply = data?.choices?.[0]?.message?.content || "Sem resposta.";

    output.textContent = reply;
    resultCard.classList.remove("hidden");
  } catch (err) {
    errorBox.classList.remove("hidden");
    errorBox.textContent = "Erro ao gerar a cifra. Verifique sua conexão ou sua API key.";
    console.error(err);
  }

  showLoading(false);
});

function clearMessages() {
  errorBox.classList.add("hidden");
  resultCard.classList.add("hidden");
  output.textContent = "";
}

function showLoading(state) {
  sendBtn.disabled = state;
  sendBtn.textContent = state ? "Gerando..." : "Gerar Cifra";
}
