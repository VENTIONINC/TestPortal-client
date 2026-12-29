// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { useCallback } from 'react';
import { useDispatch } from 'react-redux';

import type { AppDispatch } from '@/redux/store';
import { toaster } from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';
import {
  generatedApi,
  usePostApiV2UsersByUserIdMcpTokenMutation,
  useDeleteApiV2UsersByUserIdMcpTokenMutation,
} from '@/redux/apis/generatedApi';

export const useMCPKeys = () => {
  const dispatch = useDispatch<AppDispatch>();

  const { user } = useAuth();
  const mcpToken = user?.mcpToken || null;
  const tokenExpiresAt = user?.mcpTokenExpiresAt ?? null;
  const updateCredential = useCallback(
    (userId: string, token: string | null, expiresAt: string | null) => {
      dispatch(
        generatedApi.util.updateQueryData('getApiV2UsersByUserId', { userId }, (profile) => {
          profile.mcpToken = token;
          profile.mcpTokenExpiresAt = expiresAt;
        }),
      );
    },
    [dispatch],
  );

  const [generateMcpToken, { isLoading: isRequestingToken }] = usePostApiV2UsersByUserIdMcpTokenMutation();
  const [revokeMcpToken, { isLoading: isRevokingToken }] = useDeleteApiV2UsersByUserIdMcpTokenMutation();

  const handleRequestToken = useCallback(async () => {
    if (!user?.id) {
      toaster.create({
        title: 'Error',
        description: 'User not found. Please log in again.',
        type: 'error',
      });
      return;
    }

    try {
      const response = await generateMcpToken({
        userId: user.id,
      }).unwrap();

      updateCredential(user.id, response.mcpToken, response.expiresAt);

      toaster.create({
        title: 'MCP Token Generated',
        description: 'Your MCP token has been generated successfully. Copy it to use in Claude desktop.',
        type: 'success',
      });
    } catch {
      toaster.create({
        title: 'Error',
        description: 'Failed to generate MCP token. Please try again.',
        type: 'error',
      });
    }
  }, [user?.id, generateMcpToken, updateCredential]);

  const handleRevokeToken = useCallback(async () => {
    if (!user?.id) {
      toaster.create({
        title: 'Error',
        description: 'User not found. Please log in again.',
        type: 'error',
      });
      return;
    }

    try {
      await revokeMcpToken({
        userId: user.id,
      }).unwrap();

      updateCredential(user.id, null, null);

      toaster.create({
        title: 'MCP Token Revoked',
        description: 'Your MCP token has been revoked successfully.',
        type: 'success',
      });
    } catch {
      toaster.create({
        title: 'Error',
        description: 'Failed to revoke MCP token. Please try again.',
        type: 'error',
      });
    }
  }, [user?.id, revokeMcpToken, updateCredential]);

  return {
    mcpToken,
    tokenExpiresAt,
    isRequestingToken,
    isRevokingToken,
    handleRequestToken,
    handleRevokeToken,
  };
};
