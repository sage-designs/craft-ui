import { DesignEditorExample } from '@/components/design-editor';

export default function DesignEditorPage() {
  return (
    <div className="h-screen">
      <DesignEditorExample />
    </div>
  );
}

export const metadata = {
  title: 'Design Editor - Emporium',
  description: 'Multipurpose frontend design editor for managing properties and styles across multiple libraries',
};