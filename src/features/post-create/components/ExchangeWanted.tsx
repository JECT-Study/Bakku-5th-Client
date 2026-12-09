import { Button, Checkbox, TextField, TopNavigation } from '@/shared/components';
import { useRef, useState, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useValidationScroll } from '../utils/useValidationScroll';
import ExchangeProgress, { type ExchangeProgressValue } from './ExchangeProgress';

type ExchangeWantedProps = {
  headerTitle: string;
  progress: ExchangeProgressValue;
  wanted: string;
  onWantedChange: (value: string) => void;
  anyItem: boolean;
  onAnyItemChange: (value: boolean) => void;
  onBack: () => void;
  onQuit: () => void;
  onNext: () => void;
};

export default function ExchangeWanted(props: ExchangeWantedProps) {
  const insets = useSafeAreaInsets();
  const [submitted, setSubmitted] = useState(false);
  const [wantedTouched, setWantedTouched] = useState(false);
  const wantedRef = useRef<ComponentRef<typeof TextInput>>(null);
  const { scrollRef, fieldLayout, focusError } = useValidationScroll<'wanted'>();
  const wantedError = !props.anyItem && !props.wanted.trim() ? '제품명을 입력해주세요.' : undefined;
  const next = () => {
    setSubmitted(true);
    if (wantedError) focusError('wanted', wantedError, wantedRef.current);
    else props.onNext();
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-white"
      style={{ paddingLeft: insets.left, paddingRight: insets.right }}
    >
      <TopNavigation
        type="screen"
        title={props.headerTitle}
        onBack={props.onBack}
        trailingLabel="그만두기"
        onTrailingPress={props.onQuit}
      />
      <ScrollView
        ref={scrollRef}
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
      >
        <ExchangeProgress {...props.progress} />
        <Text
          accessibilityRole="header"
          style={{ includeFontPadding: false }}
          className="mt-[34px] font-sans text-title-3 font-bold text-object-bold"
        >
          어떤 제품을 받고 싶나요?
        </Text>
        <View onLayout={fieldLayout('wanted')} className="mt-8">
          <TextField
            inputRef={wantedRef}
            label="제품명"
            labelWeight="bold"
            placeholder={props.anyItem ? '아무거나 상관없어요' : '제품명을 입력해주세요.'}
            accessibilityLabel="받고 싶은 제품명"
            disabled={props.anyItem}
            value={props.anyItem ? '' : props.wanted}
            error={submitted || wantedTouched ? wantedError : undefined}
            onChangeText={props.onWantedChange}
            onBlur={() => setWantedTouched(true)}
            maxLength={50}
          />
        </View>
        <Checkbox
          status={props.anyItem ? 'checked' : 'unchecked'}
          label="아무거나 상관없어요"
          size="md"
          className="mt-3 min-h-11 items-center"
          onPress={() => props.onAnyItemChange(!props.anyItem)}
        />
      </ScrollView>
      <View
        className="shrink-0 bg-white px-4 pt-3"
        style={{ paddingBottom: 8 + Math.max(34, insets.bottom) }}
      >
        <Button hierarchy="primary" size="lg" onPress={next} className="self-stretch">
          다음
        </Button>
      </View>
    </KeyboardAvoidingView>
  );
}
