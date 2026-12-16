/* МАФІЯ: те, що можна змінити без програмування */
window.MAFIA = {
  // Посилання на збір (банка monobank, PayPal, Buy Me a Coffee тощо). Поки порожньо, кнопка «Задонатити» показує пошту простору
  donat: "",
  donatEn: "",          // окреме посилання для англійської версії; якщо порожньо, береться donat
  poshta: "povirusebe.space@gmail.com",
  // Малюнки з ChatGPT: коли файли лежать у mafia/img/, поставте true
  kartynky: false,      // role-civ.webp, role-maf.webp, role-don.webp, role-cop.webp, role-doc.webp, card-back.webp
  // Власний TURN-сервер для тих, у кого мережа не пускає відео (необов'язково)
  turn: []              // приклад: [{ urls: "turn:адреса:3478", username: "...", credential: "..." }]
};
