import { Experience } from '@/types';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Card from '@/components/ui/Card';

type ExperienceDetailProps = {
  experience: Experience;
  onStartConsultation: (experience: Experience) => void;
};

export default function ExperienceDetail({ experience, onStartConsultation }: ExperienceDetailProps) {
  return (
    <Card>
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold mb-3">{experience.title}</h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {experience.tags.map(tag => (
              <Badge key={tag} variant="primary">
                {tag}
              </Badge>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-2">体験談</h3>
          <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">
            {experience.content}
          </p>
        </div>

        <div className="pt-4 border-t">
          <Button
            onClick={() => onStartConsultation(experience)}
            variant="primary"
            size="lg"
            className="w-full"
          >
            この体験者にAI相談する
          </Button>
        </div>

        <div className="text-xs text-gray-500 flex justify-between">
          <span>閲覧: {experience.viewCount}回</span>
          <span>相談: {experience.useCount}回</span>
        </div>
      </div>
    </Card>
  );
}
