import { Story } from '@/types';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import StoryDetail from '@/components/StoryDetail';

type StoryListProps = {
  stories: Story[];
  onSelect: (story: Story) => void;
  onStartCoaching?: (story: Story) => void;
  selectedId?: number;
  showInlineDetail?: boolean;
};

export default function StoryList({ stories, onSelect, onStartCoaching, selectedId, showInlineDetail = false }: StoryListProps) {
  if (stories.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p className="text-lg mb-2">関連するストーリーが見つかりませんでした</p>
        <p className="text-sm">別のキーワードで試してみてください</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="text-base sm:text-lg font-semibold mb-3">関連するストーリー ({stories.length}件)</h3>
      {stories.map((story) => (
        <div key={story.id}>
          <Card
            selected={story.id === selectedId}
            onClick={() => onSelect(story)}
          >
            <h4 className="font-semibold text-base sm:text-lg mb-1">{story.profile.name}</h4>
            <p className="text-gray-600 text-xs sm:text-sm mb-2 line-clamp-2">{story.title}</p>
            <div className="flex flex-wrap gap-1 mb-2">
              <Badge variant="primary" size="sm">{story.chapter}</Badge>
              {story.career.industries.map(ind => (
                <Badge key={ind} variant="default" size="sm">{ind}</Badge>
              ))}
            </div>
            <p className="text-gray-500 text-xs">
              {story.profile.familyStructure} / {story.profile.region}
            </p>
          </Card>
          {showInlineDetail && story.id === selectedId && onStartCoaching && (
            <div className="mt-2 lg:hidden">
              <StoryDetail story={story} onStartCoaching={onStartCoaching} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
