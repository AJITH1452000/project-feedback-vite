/**
 * React Query: project member mutations.
 * Updates the workspace cache optimistically so the UI responds immediately,
 * rolls back on failure, and re-syncs with the server on settle.
 */
import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as api from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { queryKeys, useUpdateWorkspace } from './workspace.js';

/** Update project details. Variables: { projectId, ...fields }. */
export function useUpdateProject() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const update = useUpdateWorkspace();

  return useMutation({
    mutationFn: ({ projectId, ...body }) => api.updateProject(projectId, body),
    onMutate: async ({ projectId, ...changes }) => {
      const key = queryKeys.workspace(user);
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData(key);
      update((ws) => ({
        ...ws,
        projects: ws.projects.map((p) => (p.id === projectId ? { ...p, ...changes } : p)),
      }));
      return { previous, key };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(ctx.key, ctx.previous);
    },
    onSuccess: (updated, { projectId }) => {
      update((ws) => ({
        ...ws,
        projects: ws.projects.map((p) => (p.id === projectId ? { ...p, ...updated, t: p.t, members: p.members } : p)),
      }));
    },
    onSettled: (_data, _err, _vars, ctx) => {
      queryClient.invalidateQueries({ queryKey: ctx?.key || queryKeys.workspace(user) });
    },
  });
}

/** Add a member to a project. Variables: { projectId, employeeId, assignedRole, startDate, endDate }. */
export function useAddProjectMember() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const update = useUpdateWorkspace();

  return useMutation({
    mutationFn: ({ projectId, ...body }) => api.addProjectMember(projectId, body),
    onMutate: async ({ projectId, employeeId }) => {
      const key = queryKeys.workspace(user);
      await queryClient.cancelQueries({ queryKey: key });
      const id = Number(employeeId);
      const previous = queryClient.getQueryData(key);
      update((ws) => ({
        ...ws,
        projects: ws.projects.map((p) => (p.id === projectId && !p.t.includes(id) ? { ...p, t: [...p.t, id] } : p)),
      }));
      return { previous, key };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(ctx.key, ctx.previous);
    },
    onSettled: (_data, _err, _vars, ctx) => {
      queryClient.invalidateQueries({ queryKey: ctx?.key || queryKeys.workspace(user) });
    },
  });
}

/** Remove a member from a project. Variables: { projectId, employeeId }. */
export function useRemoveProjectMember() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const update = useUpdateWorkspace();

  return useMutation({
    mutationFn: ({ projectId, employeeId }) => api.removeProjectMember(projectId, employeeId),
    onMutate: async ({ projectId, employeeId }) => {
      const key = queryKeys.workspace(user);
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData(key);
      update((ws) => ({
        ...ws,
        projects: ws.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                t: p.t.filter((id) => id !== employeeId),
                members: Array.isArray(p.members)
                  ? p.members.filter((m) => (m.employeeId ?? m.userId ?? m.id) !== employeeId)
                  : p.members,
              }
            : p,
        ),
      }));
      return { previous, key };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(ctx.key, ctx.previous);
    },
    onSettled: (_data, _err, _vars, ctx) => {
      queryClient.invalidateQueries({ queryKey: ctx?.key || queryKeys.workspace(user) });
    },
  });
}
