import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getConversations, getMessages, sendMessage, deleteMessage } from '../api/messages';
import toast from 'react-hot-toast';

export const useConversations = () => {
  return useQuery({
    queryKey: ['conversations'],
    queryFn: getConversations,
    select: (data) => data.data
  });
};

export const useMessages = (userId) => {
  return useQuery({
    queryKey: ['messages', userId],
    queryFn: () => getMessages(userId),
    enabled: !!userId,
    select: (data) => data.data.messages
  });
};

export const useSendMessage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, content }) => sendMessage(userId, content),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries(['messages', variables.userId]);
      queryClient.invalidateQueries(['conversations']);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Ошибка отправки сообщения');
    }
  });
};

export const useDeleteMessage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteMessage,
    onSuccess: (data, messageId) => {
      queryClient.invalidateQueries(['messages']);
      queryClient.invalidateQueries(['conversations']);
      toast.success('Сообщение удалено');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Ошибка удаления сообщения');
    }
  });
};