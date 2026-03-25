import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import {
  MainContainer,
  ChatContainer,
  MessageList,
  Message,
  MessageInput,
  Avatar,
  TypingIndicator,
  ConversationHeader
} from '@chatscope/chat-ui-kit-react';
import '@chatscope/chat-ui-kit-styles/dist/default/styles.min.css';
import './App.css';

// ✅ VITE PERFECT: import.meta.env.VITE_
const API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

function App() {
  const [messages, setMessages] = useState([
    {
      message: "👋 Hello! I'm your AI assistant. Ask me anything!",
      sentTime: new Date().toLocaleTimeString(),
      sender: "AI",
      direction: "incoming"
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const messageListRef = useRef(null);

  useEffect(() => {
    if (messageListRef.current) {
      messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (messageText) => {
    if (!messageText.trim()) return;

    // User message
    const userMessage = {
      message: messageText,
      sentTime: new Date().toLocaleTimeString(),
      sender: "You",
      direction: "outgoing"
    };
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    try {
      let aiResponse;
      
      // ✅ FREE MOCK AI (No key needed!)
      if (!API_KEY || API_KEY === 'sk-your-openai-key-here') {
        await new Promise(resolve => setTimeout(resolve, 1500));
        const mockResponses = [
          "That's a great question! Let me think... ✨",
          "Interesting point! Here's my perspective:",
          "I understand perfectly. Here's the answer:",
          "Thanks for asking! Let me explain:",
          "Perfect question! My response:",
          "Got it! Here's what I think:"
        ];
        aiResponse = `${mockResponses[Math.floor(Math.random() * mockResponses.length)]} This is a demo response. Add your OpenAI key to .env for real AI! 🚀`;
      } else {
        // Real OpenAI GPT
        const response = await axios.post(
          'https://api.openai.com/v1/chat/completions',
          {
            model: "gpt-3.5-turbo",
            messages: [
              { role: "system", content: "You are a helpful, friendly AI assistant. Keep responses concise and natural." },
              { role: "user", content: messageText }
            ],
            max_tokens: 500,
            temperature: 0.7
          },
          {
            headers: {
              'Authorization': `Bearer ${API_KEY}`,
              'Content-Type': 'application/json'
            }
          }
        );
        aiResponse = response.data.choices[0].message.content;
      }

      const aiMessage = {
        message: aiResponse,
        sentTime: new Date().toLocaleTimeString(),
        sender: "AI Assistant",
        direction: "incoming"
      };
      setMessages(prev => [...prev, aiMessage]);
      
    } catch (error) {
      console.error('AI Error:', error);
      const errorMsg = {
        message: "🤖 Oops! AI is taking a coffee break. Try again? ☕",
        sentTime: new Date().toLocaleTimeString(),
        sender: "AI Assistant",
        direction: "incoming"
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="app-container">
      <div className="chat-wrapper">
        <MainContainer>
          <ChatContainer>
            <ConversationHeader>
              <Avatar 
                src="https://i.pravatar.cc/150?u=a04258114e29026702d" 
                name="AI Bot" 
              />
              <ConversationHeader.Content 
                userName="🤖 AI Assistant" 
                info={API_KEY ? "Online • GPT Powered" : "Online • Demo Mode"} 
              />
            </ConversationHeader>
            
            <MessageList ref={messageListRef}>
              {messages.map((message, i) => (
                <Message
                  key={i}
                  model={{
                    message: message.message,
                    sentTime: message.sentTime,
                    sender: message.sender,
                    direction: message.direction,
                    position: "single"
                  }}
                >
                  <Avatar
                    src={
                      message.sender === "AI Assistant" || message.direction === "incoming"
                        ? "https://i.pravatar.cc/150?u=a04258114e29026702d"
                        : "https://i.pravatar.cc/150?u=a048261e29026702d"
                    }
                  />
                </Message>
              ))}
              {isTyping && (
                <TypingIndicator content="AI Assistant is typing..." />
              )}
            </MessageList>
            
            <MessageInput
              placeholder="💭 Type your message here..."
              value={inputValue}
              onChange={(val) => setInputValue(val)}
              onSend={handleSend}
              attachButton={false}
            />
          </ChatContainer>
        </MainContainer>
      </div>
    </div>
  );
}

export default App;