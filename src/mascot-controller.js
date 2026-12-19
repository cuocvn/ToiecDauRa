/**
 * Mascot Personality & Living State Machine Controller
 * - Zhongli Chibi: Calm, wise, warm mentor ("Người hướng dẫn")
 * - Wakamo: Energetic, playful, cheerful companion ("Người bạn đồng hành")
 *
 * States:
 * idle | walking | sitting | sleeping | greeting | thinking |
 * happy | celebrating | encouraging | interacting | studying | playing_snow
 */

import { createQuotePicker } from "./mascot-quotes.js";

const DIALOGUES = {
  zhongli: {
    app_open: [
      "Chào mừng trở lại phòng học mùa đông. Welcome back — ta bắt đầu nhẹ nhàng nhé.",
      "Tuyết ngoài cửa sổ rơi thật êm. Let's study together!"
    ],
    start_study: [
      "Hít thở sâu và đọc kỹ từng từ. You got this!",
      "Mỗi câu hỏi là một viên đá đặt nền cho vững vàng. Keep going!"
    ],
    correct: [
      "Chuẩn xác lắm. Great job!",
      "Tư duy rất mạch lạc. One step closer!",
      "Rất tốt — kiến thức đã bắt đầu thấm sâu rồi đấy."
    ],
    wrong: [
      "Không sao cả, đọc kỹ giải thích một chút nhé. Mistakes help us grow!",
      "Bình tĩnh nào, sai hôm nay để lần sau không bao giờ vấp nữa.",
      "Đừng vội, ta xem lại bẫy ngữ pháp ở câu này nhé. Keep going!"
    ],
    combo: [
      "Chuỗi trả lời thật ấn tượng! Phong độ rất ổn định.",
      "Tuyệt vời! Bạn đang vào nhịp học rất tốt rồi đấy."
    ],
    session_complete: [
      "Hoàn thành phiên học xuất sắc! Nghỉ mắt một chút rồi uống ngụm trà ấm nhé.",
      "Một bước tiến vững chắc hôm nay. Well done!"
    ],
    daily_goal: [
      "Bạn đã đạt mục tiêu hôm nay! Quà Giáng sinh nhỏ đã mở khóa trong phòng học.",
      "Chúc mừng hoàn thành mục tiêu ngày! Great dedication!"
    ],
    level_up: [
      "Cảnh giới vừa đột phá! Nỗ lực tích lũy đã đơm hoa kết trái.",
      "Chúc mừng thăng cấp! One step closer to mastery!"
    ],
    click: [
      "Cần ta nhắc lại mẹo ngữ pháp không? Cứ mở Cẩm nang bất cứ lúc nào nhé.",
      "Trời lạnh rồi, nhớ giữ ấm khi ôn bài nhé. Stay cozy!",
      "Đừng tạo áp lực quá — học đều mỗi ngày một ít là bền nhất.",
      "Một tách cacao nóng và 10 câu tiếng Anh, sự kết hợp hoàn hảo đấy."
    ],
    dragged: [
      "Ơ kìa, nhẹ tay thôi nhé... Bạn muốn ta ngồi ở góc nào?",
      "Chuyển chỗ ngồi mới à? Ở đâu ta cũng đồng hành cùng bạn."
    ],
    idle_tip: [
      "Mẹo nhỏ: Với Part 5, hãy nhìn 4 đáp án trước để đoán loại câu (từ loại / thì / giới từ).",
      "Mẹo nhỏ: Ở Part 7, đọc câu hỏi trước rồi quét từ khóa trong đoạn văn sẽ nhanh hơn nhiều."
    ],
    sleeping: [
      "Zzz... Ngồi nghỉ một lát cho đỡ mỏi mắt nhé..."
    ]
  },
  wakamo: {
    app_open: [
      "Yayy! Bạn quay lại rồi! Welcome back! Hôm nay tụi mình chinh phục vài câu nhé!",
      "Chào buổi học ấm áp! Let's study together!"
    ],
    start_study: [
      "Lên tinh thần nào! You got this!!",
      "Cố lên nha! Tớ cổ vũ từ góc màn hình nè!"
    ],
    correct: [
      "Chính xác luôn!! Great job!!",
      "Đỉnh quá đi mất! One step closer!",
      "Tuyệt vời! Làm thêm câu nữa nào, Keep going!"
    ],
    wrong: [
      "Hì, suýt đúng rồi! Thử lại lần sau chắc chắn ăn điểm! Mistakes help us grow!",
      "Đừng buồn nha, câu này hơi có bẫy xíu thôi. You got this!"
    ],
    combo: [
      "Woa!! Combo cháy quá đi!! Không ai cản nổi bạn luôn!!",
      "Đúng liên tiếp rồi kìa!! Siêu đỉnh!! Great job!!"
    ],
    session_complete: [
      "Hoan hô!! Xong trọn vẹn một phiên rồi!! Tự thưởng một chút nghỉ ngơi nha!",
      "Tuyệt cú mèo!! Tớ tung bông tuyết chúc mừng bạn nè!!"
    ],
    daily_goal: [
      "Đạt mục tiêu ngày rồi!! Mở quà Noel thôi nào!!",
      "Chuỗi ngày học đẹp mê ly! Cảm ơn bạn đã chăm chỉ hôm nay nha!"
    ],
    level_up: [
      "LÊN CẤP RỒI!! Chúc mừng siêu to khổng lồ!!",
      "Tỏa sáng lấp lánh luôn!! Amazing work!!"
    ],
    click: [
      "Hì hì! Gọi tớ hả? Tớ đang ngắm tuyết rơi cùng bạn nè!",
      "Bắt được bông tuyết rồi! Chúc bạn học siêu vào nha!",
      "Nào nào, duy trì chuỗi học tập cực đẹp hôm nay nhé! Keep going!",
      "Tớ pha cacao nóng xong rồi nè, cùng ôn bài tiếp thôi!"
    ],
    dragged: [
      "Á!! Nhấc tớ lên rồi!! Thả tớ lên khung kia chơi đi!!",
      "Weee!! Bay giữa trời tuyết thích quá đi mất!!"
    ],
    idle_tip: [
      "Nghỉ tay một xíu cho mắt thư giãn rồi làm tiếp nhé!",
      "Nhìn tuyết rơi bên ngoài kìa, ấm cúng quá đi!"
    ],
    sleeping: [
      "Hơ... buồn ngủ quá... Zzz..."
    ]
  }
};

function pickRandom(list) {
  if (!list || list.length === 0) return "";
  return list[Math.floor(Math.random() * list.length)];
}

export function createMascotController({ onStateChange, onBubble }) {
  const nextQuote = createQuotePicker();
  let lastAutoQuoteAt = Date.now();
  const mascots = {
    zhongli: {
      id: "zhongli",
      name: "Zhongli",
      state: "greeting",
      stateUntil: 0,
      targetX: -0.78,
      homeX: -0.78,
      mood: "calm"
    },
    wakamo: {
      id: "wakamo",
      name: "Wakamo",
      state: "greeting",
      stateUntil: 0,
      targetX: 0.78,
      homeX: 0.78,
      mood: "cheerful"
    }
  };

  let lastUserActivityAt = Date.now();
  let lastBubbleAt = 0;
  let currentCombo = 0;
  let activeMode = "both"; // both | zhongli | wakamo | hidden
  let paused = false;
  let autonomousTimer = null;

  function pickSpeaker(preferred) {
    if (activeMode === "zhongli") return "zhongli";
    if (activeMode === "wakamo") return "wakamo";
    return preferred;
  }

  function emitBubble(speakerId, text, durationMs = 4600, force = false) {
    if (activeMode === "hidden" || !text) return;
    const now = Date.now();
    // Avoid spamming speech bubbles unless forced by explicit interaction/milestone
    if (!force && now - lastBubbleAt < 3200) return;
    lastBubbleAt = now;
    const speaker = pickSpeaker(speakerId);
    onBubble?.({
      speaker,
      name: speaker === "zhongli" ? "Zhongli" : "Wakamo",
      text,
      durationMs
    });
  }

  function setMascotState(id, state, durationMs = 3500, extra = {}) {
    const m = mascots[id];
    if (!m) return;
    m.state = state;
    m.stateUntil = durationMs > 0 ? Date.now() + durationMs : 0;
    if (typeof extra.targetX === "number") m.targetX = extra.targetX;
    onStateChange?.(id, { ...m });
  }

  function markActivity() {
    const wasSleeping = mascots.zhongli.state === "sleeping" || mascots.wakamo.state === "sleeping";
    lastUserActivityAt = Date.now();
    if (wasSleeping) {
      setMascotState("zhongli", "greeting", 2800, { targetX: mascots.zhongli.homeX });
      setMascotState("wakamo", "greeting", 2800, { targetX: mascots.wakamo.homeX });
      emitBubble(pickSpeaker("zhongli"), "Chào mừng bạn quay lại! Welcome back!", 3600);
    }
  }

  function handleEvent(eventType, payload = {}) {
    if (activeMode === "hidden") return;
    lastUserActivityAt = Date.now();

    switch (eventType) {
      case "app_open": {
        setMascotState("zhongli", "greeting", 3400);
        setMascotState("wakamo", "greeting", 3400);
        const who = pickSpeaker("zhongli");
        emitBubble(who, pickRandom(DIALOGUES[who].app_open), 4800, true);
        break;
      }
      case "start_study": {
        currentCombo = 0;
        setMascotState("zhongli", "studying", 4500);
        setMascotState("wakamo", "happy", 3200);
        const who = pickSpeaker("wakamo");
        emitBubble(who, pickRandom(DIALOGUES[who].start_study), 3800);
        break;
      }
      case "thinking": {
        setMascotState("zhongli", "thinking", 5000);
        setMascotState("wakamo", "studying", 5000);
        break;
      }
      case "correct": {
        currentCombo += 1;
        if (currentCombo >= 3 && currentCombo % 3 === 0) {
          setMascotState("wakamo", "celebrating", 3800);
          setMascotState("zhongli", "happy", 3200);
          const who = pickSpeaker("wakamo");
          emitBubble(who, `Combo ×${currentCombo}! ${pickRandom(DIALOGUES[who].combo)}`, 4200, true);
        } else {
          setMascotState("wakamo", "happy", 2600);
          setMascotState("zhongli", "happy", 2400);
          // Show bubble occasionally so it feels alive without spamming every question
          if (currentCombo === 1 || Math.random() < 0.55) {
            const who = pickSpeaker("wakamo");
            emitBubble(who, pickRandom(DIALOGUES[who].correct), 3200);
          }
        }
        break;
      }
      case "wrong": {
        currentCombo = 0;
        setMascotState("zhongli", "encouraging", 3600);
        setMascotState("wakamo", "encouraging", 3000);
        const who = pickSpeaker("zhongli");
        emitBubble(who, pickRandom(DIALOGUES[who].wrong), 4200, true);
        break;
      }
      case "session_complete": {
        setMascotState("zhongli", "celebrating", 4600);
        setMascotState("wakamo", "celebrating", 4800);
        const who = pickSpeaker("wakamo");
        emitBubble(who, pickRandom(DIALOGUES[who].session_complete), 5000, true);
        break;
      }
      case "daily_goal": {
        setMascotState("zhongli", "celebrating", 5200);
        setMascotState("wakamo", "celebrating", 5200);
        const who = pickSpeaker("wakamo");
        emitBubble(who, pickRandom(DIALOGUES[who].daily_goal), 5200, true);
        break;
      }
      case "level_up": {
        setMascotState("zhongli", "celebrating", 4500);
        setMascotState("wakamo", "celebrating", 4500);
        const who = pickSpeaker("zhongli");
        emitBubble(who, pickRandom(DIALOGUES[who].level_up), 4600, true);
        break;
      }
      case "click_mascot": {
        const who = payload.mascotId || pickSpeaker(Math.random() < 0.5 ? "zhongli" : "wakamo");
        if (who === "zhongli") {
          setMascotState("zhongli", "interacting", 3200);
          emitBubble("zhongli", nextQuote("zhongli"), 5200, true);
        } else {
          setMascotState("wakamo", "celebrating", 3200);
          emitBubble("wakamo", nextQuote("wakamo"), 5200, true);
        }
        break;
      }
      case "drag_mascot": {
        const who = payload.mascotId || "wakamo";
        setMascotState(who, "interacting", 2600);
        emitBubble(who, pickRandom(DIALOGUES[who].dragged), 3200, true);
        break;
      }
      default:
        break;
    }
  }

  function tickAutonomous() {
    if (paused || activeMode === "hidden" || document.hidden) return;
    const now = Date.now();
    const idleSec = (now - lastUserActivityAt) / 1000;

    // Return timed states back to idle
    for (const id of ["zhongli", "wakamo"]) {
      const m = mascots[id];
      if (m.stateUntil > 0 && now >= m.stateUntil) {
        m.state = "idle";
        m.stateUntil = 0;
        onStateChange?.(id, { ...m });
      }
    }

    // Long inactivity (> 90s): cozy sitting / sleeping
    if (idleSec > 90) {
      if (mascots.zhongli.state !== "sleeping") {
        setMascotState("zhongli", "sleeping", 0);
        setMascotState("wakamo", "sleeping", 0);
      }
      return;
    }

    // Periodic cute motivational quote every ~32s while user is active (never spams)
    if (now - lastAutoQuoteAt > 32000 && idleSec < 75 && Math.random() < 0.45) {
      lastAutoQuoteAt = now;
      const who = pickSpeaker(Math.random() < 0.5 ? "zhongli" : "wakamo");
      setMascotState(who, who === "wakamo" ? "happy" : "interacting", 2800);
      emitBubble(who, nextQuote(who), 5000);
    }

    // Periodic gentle autonomous living actions when idle
    if (mascots.zhongli.state === "idle" && Math.random() < 0.24) {
      const choices = ["sitting", "playing_snow", "walking", "thinking"];
      const next = pickRandom(choices);
      const targetX = next === "walking"
        ? -0.95 + Math.random() * 0.45
        : mascots.zhongli.homeX;
      setMascotState("zhongli", next, 5500 + Math.random() * 3500, { targetX });
    }

    if (mascots.wakamo.state === "idle" && Math.random() < 0.28) {
      const choices = ["playing_snow", "walking", "happy", "sitting"];
      const next = pickRandom(choices);
      const targetX = next === "walking"
        ? 0.50 + Math.random() * 0.45
        : mascots.wakamo.homeX;
      setMascotState("wakamo", next, 4800 + Math.random() * 3200, { targetX });
    }
  }

  autonomousTimer = setInterval(tickAutonomous, 3200);

  return {
    handleEvent,
    markActivity,
    getState: (id) => ({ ...mascots[id] }),
    getAllStates: () => ({ zhongli: { ...mascots.zhongli }, wakamo: { ...mascots.wakamo } }),
    setMode(mode) {
      activeMode = mode;
    },
    setPaused(isPaused) {
      paused = Boolean(isPaused);
    },
    getCombo: () => currentCombo,
    destroy() {
      if (autonomousTimer) clearInterval(autonomousTimer);
    }
  };
}
