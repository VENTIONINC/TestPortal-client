// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import type { Ref } from 'react';
import { Box, Button, HStack, Input, Stack, Text, Textarea } from '@chakra-ui/react';

import type { TagEditorDraft } from './hooks/useTagEditor';

interface Props {
  editor: TagEditorDraft;
  nameInput: Ref<HTMLInputElement>;
  busy: boolean;
  duplicateMessage?: string;
  onNameChange: (name: string) => void;
  onDescriptionChange: (description: string) => void;
  onCancel: () => void;
  onSave: () => void;
}

export function TagEditorForm({
  editor,
  nameInput,
  busy,
  duplicateMessage,
  onNameChange,
  onDescriptionChange,
  onCancel,
  onSave,
}: Props) {
  const isNewTag = !editor.tag;
  const labelProps = isNewTag ? { fontSize: 'xs', color: 'text.secondary', mb: 1 } : { fontSize: 'sm' };
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSave();
      }}
    >
      <Stack gap={isNewTag ? 4 : 3}>
        <Box as="label">
          <Text {...labelProps}>Name</Text>
          <Input
            {...(isNewTag && {
              placeholder: 'For example AC-6, M1 or smoke',
              borderRadius: 'lg',
              _placeholder: { fontWeight: 'medium', color: 'fg.subtle' },
              _focus: {
                borderColor: 'border.active',
                outline: '2px solid',
                outlineColor: 'blue.muted',
                outlineOffset: '1px',
              },
            })}
            ref={nameInput}
            required
            value={editor.name}
            disabled={busy}
            aria-invalid={!!duplicateMessage}
            onChange={(event) => {
              onNameChange(event.target.value);
            }}
          />
        </Box>
        {duplicateMessage && (
          <Text role="alert" color="fg.error" fontSize="sm">
            {duplicateMessage}
          </Text>
        )}
        <Box as="label">
          <Text {...labelProps}>{isNewTag ? 'Description' : 'Description (optional)'}</Text>
          <Textarea
            {...(isNewTag && {
              placeholder: 'What this tag stands for, for example the text of the criterion (optional)',
              h: '82px',
              borderRadius: 'lg',
              resize: 'none',
              _placeholder: { color: 'fg.subtle' },
            })}
            value={editor.description}
            disabled={busy}
            onChange={(event) => onDescriptionChange(event.target.value)}
          />
        </Box>
        <HStack justify="flex-end">
          <Button
            size={isNewTag ? 'md' : 'sm'}
            variant={isNewTag ? 'ghost' : 'outline'}
            disabled={busy}
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size={isNewTag ? 'md' : 'sm'}
            variant="primary"
            {...(isNewTag && {
              px: 4,
              borderRadius: 'lg',
              _disabled: { bg: 'button.secondary.bg.disabled', color: 'text.secondary', opacity: 1 },
            })}
            disabled={busy || !editor.name.trim() || !!duplicateMessage}
          >
            {editor.tag ? 'Save changes' : 'Create tag'}
          </Button>
        </HStack>
      </Stack>
    </form>
  );
}
