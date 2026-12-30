// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { Box, Text } from '@chakra-ui/react';

import { formatRecordTimestamp } from '@/utils/formatRecordTimestamp';

import { useTokenExpired } from './hooks';
import type { TokenExpirationProps } from './types';

export function TokenExpiration({ expiresAt }: TokenExpirationProps) {
  const expired = useTokenExpired(expiresAt);

  return (
    <Box>
      <Text fontSize="sm" color="text.muted">
        <strong>{expired ? 'Expired' : 'Expires'}:</strong> {formatRecordTimestamp(new Date(expiresAt))}
      </Text>
    </Box>
  );
}
