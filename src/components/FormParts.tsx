// 各機能の入力フォームで共通して使う部品

type ChoiceProps<T extends string> = {
  legend: string;
  name: string;
  options: Record<T, { label: string }>;
  value: T;
  onChange: (value: T) => void;
};

/** 選択肢から1つを選ぶ。紙の申込書のように、選んだ言葉を丸で囲む */
export function Choice<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
}: ChoiceProps<T>) {
  return (
    <fieldset>
      <legend className="mb-1 text-sm font-bold">{legend}</legend>
      <div className="-ml-3 flex flex-wrap lg:flex-col lg:items-start">
        {(Object.keys(options) as T[]).map((key) => (
          <label
            key={key}
            className="cursor-pointer rounded-[50%] border-2 border-transparent px-4 py-2 text-[0.9375rem] hover:border-rule has-checked:-rotate-1 has-checked:border-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink"
          >
            <input
              type="radio"
              name={name}
              className="sr-only"
              checked={value === key}
              onChange={() => onChange(key)}
            />
            {options[key].label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

type SourceTextProps = {
  id: string;
  label: string;
  placeholder: string;
  maxChars: number;
  value: string;
  onChange: (value: string) => void;
};

/** 文字数の表示が付いた、長い文章の入力欄 */
export function SourceText({
  id,
  label,
  placeholder,
  maxChars,
  value,
  onChange,
}: SourceTextProps) {
  const isTooLong = value.length > maxChars;
  return (
    <div className="flex h-full flex-col">
      <div className="mb-2 flex min-h-6 items-baseline justify-between gap-4 text-sm">
        <label htmlFor={id} className="font-bold">
          {label}
        </label>
        <span
          id={`${id}-count`}
          className={isTooLong ? "font-bold text-shu" : "text-muted"}
        >
          {value.length.toLocaleString()} / {maxChars.toLocaleString()}字
        </span>
      </div>
      <textarea
        id={id}
        aria-describedby={`${id}-count`}
        aria-invalid={isTooLong}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="manuscript block h-72 w-full resize-y placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink lg:h-auto lg:flex-1 lg:resize-none"
      />
    </div>
  );
}

type SubmitButtonsProps = {
  label: string;
  loadingLabel: string;
  disabled: boolean;
  isLoading: boolean;
  onStop: () => void;
};

/** 実行ボタンと、生成中だけ出る中止ボタン */
export function SubmitButtons({
  label,
  loadingLabel,
  disabled,
  isLoading,
  onStop,
}: SubmitButtonsProps) {
  return (
    <div className="flex gap-2 lg:flex-col">
      <button
        type="submit"
        disabled={disabled || isLoading}
        className="flex-1 rounded-sm bg-ink px-4 py-3 font-bold text-paper hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:bg-transparent disabled:text-muted disabled:ring-1 disabled:ring-rule disabled:ring-inset"
      >
        {isLoading ? loadingLabel : label}
      </button>
      {isLoading && (
        <button
          type="button"
          onClick={onStop}
          className="rounded-sm px-4 py-2 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ink"
        >
          中止
        </button>
      )}
    </div>
  );
}
