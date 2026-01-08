import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { toast } from 'sonner@2.0.3';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
}

interface ChatContextType {
  // State
  conversations: Conversation[];
  currentConversationId: string | null;
  isLoading: boolean;
  hasLoadedHistory: boolean;

  // Actions
  setCurrentConversationId: (id: string | null) => void;
  sendMessage: (message: string, conversationId?: string) => Promise<void>;
  loadChatHistory: () => Promise<void>;
  createNewConversation: () => string;
  deleteConversation: (conversationId: string) => Promise<void>;
  clearCurrentConversation: () => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export function ChatProvider({ children }: { children: ReactNode }) {
  const [conversations, setConversations] = useState<Conversation[]>([
    {
      id: 'default',
      title: 'Hội thoại mới',
      messages: [],
      createdAt: new Date(),
    },
  ]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>('default');
  const [isLoading, setIsLoading] = useState(false);
  const [hasLoadedHistory, setHasLoadedHistory] = useState(false);

  // Get current conversation
  const currentConversation = conversations.find(c => c.id === currentConversationId);

  // Load chat history from backend
  const loadChatHistory = async () => {
    if (hasLoadedHistory) return;

    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        'https://draconially-tintometric-stevie.ngrok-free.dev/api/Chat/history',
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
            'ngrok-skip-browser-warning': 'true',
          },
        }
      );

      if (response.ok) {
        const history = await response.json();
        console.log('API History Response:', history);

        if (!Array.isArray(history) || history.length === 0) {
          setHasLoadedHistory(true);
          return;
        }

        // Convert history to conversations format
        // Assuming API returns array of conversations or messages
        const loadedConversations: Conversation[] = [];

        history.forEach((item: any) => {
          if (item.userMessage && item.botResponse) {
            // Format 1: Grouped by conversation
            const convId = item.conversationId || item.id || Date.now().toString();
            let conv = loadedConversations.find(c => c.id === convId);
            
            if (!conv) {
              conv = {
                id: convId,
                title: item.title || item.userMessage.slice(0, 30) + '...',
                messages: [],
                createdAt: new Date(item.timestamp || item.dateCreated || Date.now()),
              };
              loadedConversations.push(conv);
            }

            conv.messages.push({
              id: `${convId}-user-${conv.messages.length}`,
              role: 'user',
              content: item.userMessage,
              timestamp: new Date(item.timestamp || item.dateCreated),
            });

            conv.messages.push({
              id: `${convId}-assistant-${conv.messages.length}`,
              role: 'assistant',
              content: item.botResponse,
              timestamp: new Date(item.timestamp || item.dateCreated),
            });
          } else if (item.role && item.content) {
            // Format 2: Individual messages
            const convId = item.conversationId || 'default';
            let conv = loadedConversations.find(c => c.id === convId);
            
            if (!conv) {
              conv = {
                id: convId,
                title: item.content.slice(0, 30) + '...',
                messages: [],
                createdAt: new Date(item.timestamp || item.dateCreated || Date.now()),
              };
              loadedConversations.push(conv);
            }

            conv.messages.push({
              id: item.id || `${convId}-${conv.messages.length}`,
              role: item.role === 'user' ? 'user' : 'assistant',
              content: item.content,
              timestamp: new Date(item.timestamp || item.dateCreated),
            });
          }
        });

        if (loadedConversations.length > 0) {
          setConversations(loadedConversations);
          setCurrentConversationId(loadedConversations[0].id);
        }
      }
    } catch (error) {
      console.error('Error loading chat history:', error);
    } finally {
      setIsLoading(false);
      setHasLoadedHistory(true);
    }
  };

  // Send message to backend with streaming
  const sendMessage = async (messageText: string, conversationId?: string) => {
    if (!messageText.trim() || isLoading) return;

    const targetConvId = conversationId || currentConversationId || 'default';
    const userMessageId = `${Date.now()}-user`;
    const assistantMessageId = `${Date.now()}-assistant`;

    // Add user message immediately
    const userMessage: Message = {
      id: userMessageId,
      role: 'user',
      content: messageText.trim(),
      timestamp: new Date(),
    };

    setConversations(prev =>
      prev.map(conv =>
        conv.id === targetConvId
          ? {
              ...conv,
              messages: [...conv.messages, userMessage],
              title: conv.messages.length === 0 ? messageText.slice(0, 30) + '...' : conv.title,
            }
          : conv
      )
    );

    setIsLoading(true);

    // Add placeholder for assistant message
    const assistantMessage: Message = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
    };

    setConversations(prev =>
      prev.map(conv =>
        conv.id === targetConvId
          ? { ...conv, messages: [...conv.messages, assistantMessage] }
          : conv
      )
    );

    try {
      const token = localStorage.getItem('token');

      // Use streaming API
      const response = await fetch(
        'https://draconially-tintometric-stevie.ngrok-free.dev/api/Chat/stream',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
            'ngrok-skip-browser-warning': 'true',
          },
          body: JSON.stringify({
            message: messageText.trim(),
          }),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      // Handle SSE streaming response
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let accumulatedText = '';
      let newConversationId = '';

      if (reader) {
        let buffer = '';
        let currentEvent = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (!line.trim()) {
              currentEvent = '';
              continue;
            }

            if (line.startsWith('event:')) {
              currentEvent = line.substring(6).trim();
              continue;
            }

            if (line.startsWith('data:')) {
              const data = line.substring(5).trim();

              if (currentEvent === 'meta') {
                try {
                  const meta = JSON.parse(data);
                  newConversationId = meta.conversationId || '';
                  console.log('Conversation ID:', newConversationId);

                  // Update conversation ID if it was 'default'
                  if (targetConvId === 'default' && newConversationId) {
                    setConversations(prev =>
                      prev.map(conv =>
                        conv.id === 'default'
                          ? { ...conv, id: newConversationId }
                          : conv
                      )
                    );
                    setCurrentConversationId(newConversationId);
                  }
                } catch (e) {
                  console.error('Error parsing meta:', e);
                }
              } else if (currentEvent === 'delta') {
                accumulatedText += data;

                // Update assistant message in real-time
                setConversations(prev =>
                  prev.map(conv => {
                    if (conv.id === targetConvId || (newConversationId && conv.id === newConversationId)) {
                      const messages = [...conv.messages];
                      const lastIndex = messages.length - 1;
                      if (messages[lastIndex]?.role === 'assistant') {
                        messages[lastIndex] = {
                          ...messages[lastIndex],
                          content: accumulatedText,
                        };
                      }
                      return { ...conv, messages };
                    }
                    return conv;
                  })
                );
              } else if (currentEvent === 'done') {
                console.log('Stream done');
                break;
              }
            }
          }
        }
      }

      if (!accumulatedText) {
        // No content received, show error
        setConversations(prev =>
          prev.map(conv => {
            if (conv.id === targetConvId || (newConversationId && conv.id === newConversationId)) {
              const messages = [...conv.messages];
              const lastIndex = messages.length - 1;
              if (messages[lastIndex]?.role === 'assistant') {
                messages[lastIndex] = {
                  ...messages[lastIndex],
                  content: 'Xin lỗi, tôi không thể trả lời lúc này.',
                };
              }
              return { ...conv, messages };
            }
            return conv;
          })
        );
      }
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Đã xảy ra lỗi khi gửi tin nhắn');

      // Remove failed assistant message
      setConversations(prev =>
        prev.map(conv =>
          conv.id === targetConvId
            ? { ...conv, messages: conv.messages.slice(0, -1) }
            : conv
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Create new conversation
  const createNewConversation = () => {
    const newId = `conv-${Date.now()}`;
    const newConv: Conversation = {
      id: newId,
      title: 'Hội thoại mới',
      messages: [],
      createdAt: new Date(),
    };
    setConversations(prev => [newConv, ...prev]);
    setCurrentConversationId(newId);
    return newId;
  };

  // Delete conversation
  const deleteConversation = async (conversationId: string) => {
    try {
      const token = localStorage.getItem('token');
      
      // Only call API if it's not a local-only conversation
      if (!conversationId.startsWith('conv-') && conversationId !== 'default') {
        const response = await fetch(
          `https://draconially-tintometric-stevie.ngrok-free.dev/api/Chat/conversation/${conversationId}`,
          {
            method: 'DELETE',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
              'ngrok-skip-browser-warning': 'true',
            },
          }
        );

        if (!response.ok) {
          throw new Error('Failed to delete conversation');
        }
      }

      // Remove from local state
      setConversations(prev => {
        const filtered = prev.filter(c => c.id !== conversationId);
        
        // If we deleted all conversations, create a new default one
        if (filtered.length === 0) {
          return [{
            id: 'default',
            title: 'Hội thoại mới',
            messages: [],
            createdAt: new Date(),
          }];
        }
        
        return filtered;
      });

      // Update current conversation if needed
      if (currentConversationId === conversationId) {
        const remaining = conversations.filter(c => c.id !== conversationId);
        setCurrentConversationId(remaining.length > 0 ? remaining[0].id : 'default');
      }

      toast.success('Đã xóa hội thoại');
    } catch (error) {
      console.error('Error deleting conversation:', error);
      toast.error('Không thể xóa hội thoại');
    }
  };

  // Clear current conversation
  const clearCurrentConversation = () => {
    if (!currentConversationId) return;
    
    setConversations(prev =>
      prev.map(conv =>
        conv.id === currentConversationId
          ? { ...conv, messages: [] }
          : conv
      )
    );
  };

  const value: ChatContextType = {
    conversations,
    currentConversationId,
    isLoading,
    hasLoadedHistory,
    setCurrentConversationId,
    sendMessage,
    loadChatHistory,
    createNewConversation,
    deleteConversation,
    clearCurrentConversation,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChatContext() {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChatContext must be used within a ChatProvider');
  }
  return context;
}
