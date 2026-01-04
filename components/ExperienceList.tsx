import { Experience } from '@/types';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';

type ExperienceListProps = {
  experiences: Experience[];
  onSelect: (experience: Experience) => void;
  selectedId?: string;
};

export default function ExperienceList({ experiences, onSelect, selectedId }: ExperienceListProps) {
  if (experiences.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p className="text-lg mb-2">関連する体験談が見つかりませんでした</p>
        <p className="text-sm">別のキーワードで試してみるか、体験談を登録してください</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold mb-3">関連する体験談 ({experiences.length}件)</h3>
      {experiences.map((experience) => (
        <Card
          key={experience.id}
          selected={experience.id === selectedId}
          onClick={() => onSelect(experience)}
        >
          <h4 className="font-semibold text-lg mb-2">{experience.title}</h4>
          <p className="text-gray-600 text-sm line-clamp-2 mb-2">{experience.content}</p>
          <div className="flex flex-wrap gap-1">
            {experience.tags.map(tag => (
              <Badge key={tag} variant="primary" size="sm">
                {tag}
              </Badge>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}
