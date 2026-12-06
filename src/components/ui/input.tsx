import { useColorScheme } from 'nativewind';
import * as React from 'react';
import { Platform, TextInput } from 'react-native';

import { INPUT_PLACEHOLDER_COLORS } from '@/lib/theme';
import { cn } from '@/lib/utils';

function Input({
  className,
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
        'border-border/80 bg-secondary/40 text-foreground dark:border-foreground/25 dark:bg-secondary/50 flex h-10 w-full min-w-0 flex-row items-center rounded-xl border px-3.5 py-1 text-base leading-5 shadow-none sm:h-9',
        isFocused && 'border-foreground bg-background dark:border-foreground',
        props.editable === false &&
          cn(
            'opacity-50',
            Platform.select({ web: 'disabled:pointer-events-none disabled:cursor-not-allowed' })
          ),
        Platform.select({
          web: cn(
            'placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground outline-none transition-[color,box-shadow] md:text-sm',
            'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]',
            'aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive'
          ),
          native: 'placeholder:text-muted-foreground',
        }),
        className
      )}
      placeholderTextColor={placeholderTextColor ?? INPUT_PLACEHOLDER_COLORS[resolvedTheme]}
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

export { Input };
