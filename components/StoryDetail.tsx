import { Story } from '@/types';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Card from '@/components/ui/Card';

type StoryDetailProps = {
  story: Story;
  onStartCoaching: (story: Story) => void;
};

export default function StoryDetail({ story, onStartCoaching }: StoryDetailProps) {
  return (
    <Card>
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold mb-1">{story.profile.name}</h2>
          <p className="text-gray-600 text-sm mb-3">{story.title}</p>
          <div className="flex flex-wrap gap-2 mb-4">
            <Badge variant="primary">{story.chapter}</Badge>
            {story.career.industries.map(ind => (
              <Badge key={ind} variant="default">{ind}</Badge>
            ))}
            {story.career.occupations.slice(0, 3).map(occ => (
              <Badge key={occ} variant="default">{occ}</Badge>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-1">基本情報</h3>
          <div className="text-sm text-gray-600 space-y-1">
            <p>家族構成: {story.profile.familyStructure}</p>
            <p>地域: {story.profile.region}</p>
            <p>転職回数: {story.career.jobChangeCount}</p>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-1">キャリア</h3>
          <p className="text-gray-800 text-sm whitespace-pre-wrap leading-relaxed line-clamp-6">
            {story.career.summary}
          </p>
        </div>

        {story.message && (
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-1">メッセージ</h3>
            <p className="text-gray-800 text-sm whitespace-pre-wrap leading-relaxed line-clamp-4">
              {story.message}
            </p>
          </div>
        )}

        <div className="pt-4 border-t">
          <Button
            onClick={() => onStartCoaching(story)}
            variant="primary"
            size="lg"
            className="w-full"
          >
            この人に壁打ちしてもらう
          </Button>
        </div>
      </div>
    </Card>
  );
}
