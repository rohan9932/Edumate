import { useColorScheme } from 'nativewind';
import * as React from 'react';
import { Platform, TextInput } from 'react-native';

import { INPUT_PLACEHOLDER_COLORS } from '@/lib/theme';
import { cn } from '@/lib/utils';

function Textarea({
  className,
  multiline = true,
  numberOfLines = Platform.select({ web: 2, native: 8 }), // On web, numberOfLines also determines initial height. On native, it determines the maximum height.
  placeholderClassName,
  placeholderTextColor,
  onFocus,
  onBlur,
  ...props
}: React.ComponentProps<typeof TextInput> & React.RefAttributes<TextInput>) {
  const { colorScheme } = useColorScheme();
  const [isFocused, setIsFocused] = React.useState(false);
  const resolvedTheme = colorScheme === 'dark' ? 'dark' : 'light';

  return (
    <TextInput
      className={cn(
        'text-foreground border-border/80 bg-secondary/40 dark:border-foreground/25 dark:bg-secondary/50 flex min-h-20 w-full flex-row rounded-xl border px-3.5 py-2.5 text-base shadow-none md:text-sm',
        isFocused && 'border-foreground bg-background dark:border-foreground',
        Platform.select({
          web: 'placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive field-sizing-content resize-y outline-none transition-[color,box-shadow] focus-visible:ring-[3px] disabled:cursor-not-allowed',
        }),
        props.editable === false && 'opacity-50',
        className
      )}
      placeholderClassName={cn('text-muted-foreground', placeholderClassName)}
      placeholderTextColor={placeholderTextColor ?? INPUT_PLACEHOLDER_COLORS[resolvedTheme]}
      multiline={multiline}
      numberOfLines={numberOfLines}
      textAlignVertical="top"
      onFocus={(event) => {
        setIsFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setIsFocused(false);
        onBlur?.(event);
      }}
      {...props}
    />
  );
}

export { Textarea };
