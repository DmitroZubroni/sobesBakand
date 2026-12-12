import { EmptyState, ButtonLink } from "@/components/ui";

export default function NotFound() {
  return (
    <EmptyState
      icon="search"
      title="Такой страницы нет"
      action={
        <ButtonLink href="/" variant="primary">
          На главную
        </ButtonLink>
      }
    >
      Возможно, файл вопроса переименовали или перенесли в другой подраздел. Найдите его поиском — клавиша «/».
    </EmptyState>
  );
}
