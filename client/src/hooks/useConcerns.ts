import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ConcernFormData, FeedbackFormValues } from '../schemas/concern';
import {
  getConcern,
  getHistory,
  submitConcern,
  submitFeedback,
} from '../services/concernService';

export function useSubmitConcern() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (form: ConcernFormData) => submitConcern(form),
    onSuccess: (result) => {
      queryClient.setQueryData(['concern', result.request.id], result);
      queryClient.invalidateQueries({ queryKey: ['history'] });
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}

export function useConcern(requestId: string | undefined) {
  return useQuery({
    queryKey: ['concern', requestId],
    queryFn: () => getConcern(requestId as string),
    enabled: Boolean(requestId),
  });
}

export function useHistory() {
  return useQuery({
    queryKey: ['history'],
    queryFn: getHistory,
  });
}

export function useSubmitFeedback(requestId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: FeedbackFormValues) =>
      submitFeedback(requestId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['concern', requestId] });
      queryClient.invalidateQueries({ queryKey: ['history'] });
    },
  });
}
