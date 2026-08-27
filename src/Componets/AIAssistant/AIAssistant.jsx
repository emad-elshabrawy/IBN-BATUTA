import { useState, useEffect, useRef } from "react";
import { FaRobot, FaTimes, FaPaperPlane, FaUser } from "react-icons/fa";
import styles from "./AIAssistant.module.css";

const AIAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: "bot",
      text: "Marhaban! I am your Ibn Batotah AI Guide. How can I help you plan your journey, discover restaurants, or join travel groups today?",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping]);

  const handleSend = (textToSend) => {
    const text = textToSend || inputValue;
    if (!text.trim()) return;

    // Add user message
    const userMsg = {
      id: Date.now(),
      sender: "user",
      text: text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInputValue("");

    // Simulate AI response
    setIsTyping(true);
    setTimeout(() => {
      let replyText = "";
      const lowerText = text.toLowerCase();

      if (lowerText.includes("ibn batotah") || lowerText.includes("who is")) {
        replyText = "Abu Abdullah Muhammad ibn Batutah was a legendary Moroccan explorer who traveled the medieval world. This platform is named after him to inspire you to explore new cultures, discover places, and build travel groups!";
      } else if (
        lowerText.includes("suggest") || 
        lowerText.includes("recommend") || 
        lowerText.includes("place") || 
        lowerText.includes("destination") || 
        lowerText.includes("اقترح") || 
        lowerText.includes("ترشيح") || 
        lowerText.includes("مكان") || 
        lowerText.includes("أماكن") || 
        lowerText.includes("اماكن")
      ) {
        if (lowerText.includes("restaurant") || lowerText.includes("food") || lowerText.includes("مطعم") || lowerText.includes("أكل")) {
          replyText = "Here are my top recommended restaurants near you: \n1. Spazio (⭐ 4.9) - Cozy atmosphere and Italian pizzas.\n2. مطعم تظبيطة (⭐ 3.6) - Famous for traditional local Egyptian dishes.\n3. Taboon (⭐ 4.5) - Great Middle Eastern grill options!";
        } else if (lowerText.includes("hotel") || lowerText.includes("stay") || lowerText.includes("فندق") || lowerText.includes("فنادق")) {
          replyText = "Here are my top recommended places to stay: \n1. Pyramids View Hotel (⭐ 4.8) - Spectacular views of Giza Pyramids.\n2. Steigenberger Cecil Hotel (⭐ 4.7) - Historic elegance in Alexandria.\n3. Hilton Ramses Cairo (⭐ 4.6) - Luxurious stay by the Nile River.";
        } else {
          replyText = "Here are some must-visit destinations I recommend on Ibn Batotah:\n1. Giza Pyramids (Giza, Historical Monument, ⭐ 4.9)\n2. Khan el-Khalili (Cairo, Traditional Market, ⭐ 4.7)\n3. Qaitbay Citadel (Alexandria, Historic Fort, ⭐ 4.8)\n4. Al-Azhar Park (Cairo, Great views & green spaces, ⭐ 4.5)";
        }
      } else if (lowerText.includes("restaurant") || lowerText.includes("food") || lowerText.includes("eat") || lowerText.includes("مطعم") || lowerText.includes("أكل")) {
        replyText = "You can discover amazing local dining options on our Categories page! We feature everything from traditional cuisines to modern cafes. Simply browse through our categories or use the restaurant detail cards to see reviews.";
      } else if (lowerText.includes("group") || lowerText.includes("join") || lowerText.includes("travel together") || lowerText.includes("جروب") || lowerText.includes("مجموعة")) {
        replyText = "Joining groups is easy! Head over to the 'Public Groups' section. You'll find lists of active travel communities, upcoming meetups, and details about their destinations. Click 'Join Group' to connect with fellow explorers.";
      } else if (lowerText.includes("credit") || lowerText.includes("payment") || lowerText.includes("pay") || lowerText.includes("دفع") || lowerText.includes("رصيد")) {
        replyText = "Credits are used to book trips and pay for reservations on Ibn Batotah. You can top up your balance, view receipt details, and complete checkouts securely through our Credits & Confirm Payment page.";
      } else if (lowerText.includes("hello") || lowerText.includes("hi") || lowerText.includes("hey") || lowerText.includes("مرحبا") || lowerText.includes("أهلا") || lowerText.includes("سلام")) {
        replyText = "Hello! I'm ready to help you navigate Ibn Batotah. Feel free to ask about our destinations, booking credits, or search features!";
      } else {
        replyText = "That's an interesting question! As your Ibn Batotah assistant, I'd suggest checking out our weekly recommendations on the homepage, or clicking the map button on the bottom right to set your location for local results.";
      }

      const botMsg = {
        id: Date.now() + 1,
        sender: "bot",
        text: replyText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, botMsg]);
      setIsTyping(false);
    }, 1200);
  };

  const suggestionPrompts = [
    { text: "🗺️ Tell me about Ibn Batotah", query: "Who is Ibn Batotah?" },
    { text: "🍽️ Find popular restaurants", query: "Where are the restaurants?" },
    { text: "👥 How do I join public groups?", query: "How to join public groups?" },
    { text: "💳 Explain credits & payments", query: "How do credits work?" }
  ];

  return (
    <>
      {/* Floating Trigger Button - Fixed to Bottom Left */}
      <div className={styles.floatingWrapper}>
        <button 
          className={`${styles.triggerBtn} ${isOpen ? styles.active : ""}`} 
          onClick={() => setIsOpen(!isOpen)}
          title="AI Travel Assistant"
          aria-label="Toggle AI Assistant"
        >
          <FaRobot className={styles.triggerIcon} />
          <span className={styles.pulseRing}></span>
        </button>
      </div>

      {/* Slide-out Sidebar Drawer */}
      <div className={`${styles.drawerContainer} ${isOpen ? styles.open : ""}`}>
        {/* Header */}
        <div className={styles.drawerHeader}>
          <div className={styles.headerInfo}>
            <div className={styles.avatarCircle}>
              <FaRobot className={styles.avatarIcon} />
            </div>
            <div>
              <h4 className={styles.headerTitle}>Batotah AI Guide</h4>
              <span className={styles.headerSubtitle}>AI Travel Companion</span>
            </div>
          </div>
          <button 
            className={styles.closeBtn} 
            onClick={() => setIsOpen(false)}
            aria-label="Close Assistant"
          >
            <FaTimes />
          </button>
        </div>

        {/* Chat Area */}
        <div className={styles.chatArea}>
          <div className={styles.messagesList}>
            {messages.map((msg) => (
              <div 
                key={msg.id} 
                className={`${styles.messageWrapper} ${
                  msg.sender === "user" ? styles.userWrapper : styles.botWrapper
                }`}
              >
                <div className={styles.messageBubble}>
                  <div className={styles.messageMeta}>
                    {msg.sender === "user" ? (
                      <span className={styles.senderName}><FaUser size={10} /> You</span>
                    ) : (
                      <span className={styles.senderName}><FaRobot size={10} /> Guide</span>
                    )}
                    <span className={styles.messageTime}>{msg.time}</span>
                  </div>
                  <p className={styles.messageText}>{msg.text}</p>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className={`${styles.messageWrapper} ${styles.botWrapper}`}>
                <div className={styles.messageBubble}>
                  <div className={styles.typingIndicator}>
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
        </div>

        {/* Suggestion Prompts */}
        <div className={styles.suggestionsContainer}>
          <p className={styles.suggestionsTitle}>Suggested Questions:</p>
          <div className={styles.suggestionsList}>
            {suggestionPrompts.map((prompt, idx) => (
              <button 
                key={idx} 
                className={styles.suggestionChip}
                onClick={() => handleSend(prompt.query)}
              >
                {prompt.text}
              </button>
            ))}
          </div>
        </div>

        {/* Input Form */}
        <form 
          className={styles.inputForm} 
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
        >
          <input 
            type="text" 
            placeholder="Type a message..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            className={styles.chatInput}
          />
          <button 
            type="submit" 
            className={styles.sendBtn}
            disabled={!inputValue.trim()}
            aria-label="Send Message"
          >
            <FaPaperPlane />
          </button>
        </form>
      </div>
    </>
  );
};

export default AIAssistant;
