import { useState } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';

const predefinedResponses = {
  "how to apply": "To apply for a job, navigate to the Student Dashboard, find the job you're interested in, and follow the eligibility instructions provided by the HR.",
  "what is this portal": "This is a full-stack consultancy portal that connects Job Seekers (Students) with Recruiters (HR) under an Admin's supervision.",
  "contact hr": "You can find HR contact details or eligibility criteria in the specific job posting details.",
  "default": "I'm a simple bot! I can answer: 'How to apply', 'What is this portal', or 'Contact HR'."
};

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([{ text: "Hi! How can I help you today?", isBot: true }]);
  const [input, setInput] = useState('');

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = input.trim().toLowerCase();
    setMessages(prev => [...prev, { text: input, isBot: false }]);
    setInput('');

    setTimeout(() => {
      let botReply = predefinedResponses["default"];
      
      if (userMsg.includes("apply")) botReply = predefinedResponses["how to apply"];
      else if (userMsg.includes("what") || userMsg.includes("portal")) botReply = predefinedResponses["what is this portal"];
      else if (userMsg.includes("hr") || userMsg.includes("contact")) botReply = predefinedResponses["contact hr"];

      setMessages(prev => [...prev, { text: botReply, isBot: true }]);
    }, 500);
  };

  return (
    <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 50 }}>
      {isOpen ? (
        <div className="card" style={{ width: '320px', height: '400px', display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
          <div style={{ backgroundColor: 'var(--primary-color)', color: 'var(--white)', padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: '600' }}>FAQ Assistant</span>
            <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}>
              <X size={20} />
            </button>
          </div>
          
          <div style={{ flex: 1, padding: '1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', backgroundColor: '#f9fafb' }}>
            {messages.map((msg, i) => (
              <div key={i} style={{ alignSelf: msg.isBot ? 'flex-start' : 'flex-end', maxWidth: '80%' }}>
                <div style={{ 
                  padding: '0.75rem', 
                  borderRadius: '12px', 
                  backgroundColor: msg.isBot ? 'white' : 'var(--primary-color)',
                  color: msg.isBot ? 'var(--text-color)' : 'white',
                  border: msg.isBot ? '1px solid var(--border-color)' : 'none',
                  fontSize: '0.875rem'
                }}>
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSend} style={{ display: 'flex', padding: '0.75rem', borderTop: '1px solid var(--border-color)', backgroundColor: 'white' }}>
            <input 
              type="text" 
              className="form-control" 
              placeholder="Ask a question..." 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              style={{ borderRadius: '4px 0 0 4px', borderRight: 'none', marginBottom: 0 }}
            />
            <button type="submit" className="btn btn-primary" style={{ borderRadius: '0 4px 4px 0' }}>
              <Send size={18} />
            </button>
          </form>
        </div>
      ) : (
        <button 
          onClick={() => setIsOpen(true)}
          style={{ 
            width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'var(--accent-color)', 
            color: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', 
            justifyContent: 'center', boxShadow: 'var(--shadow-lg)', transition: 'var(--transition)' 
          }}
          onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
          onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          <MessageCircle size={28} />
        </button>
      )}
    </div>
  );
};

export default Chatbot;
