document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const spQuery = params.get("san-pham");
  const topicInput = document.getElementById("topicProduct");
  if (spQuery && topicInput) {
    topicInput.value = spQuery;
  }

  const form = document.getElementById("contactForm");
  const feedback = document.getElementById("contactFeedback");

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const ten = document.getElementById("senderName")?.value.trim() || "Bạn";
    const chuDe = topicInput?.value.trim();

    if (feedback) {
      feedback.classList.remove("hidden");
      feedback.textContent = `Cảm ơn ${ten}! Câu hỏi${chuDe ? ` về "${chuDe}"` : ""} đã được ghi nhận trên giao diện.`;
    }
    hienThongBao("Đã gửi yêu cầu tư vấn thành công");
    form.reset();
  });
});