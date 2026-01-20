import { useParams, useNavigate } from 'react-router-dom';
import { usePost, useUpdatePost } from '../hooks/usePosts';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';

export default function PostDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: post, isLoading } = usePost(id!);
  const updatePost = useUpdatePost();

  if (isLoading) {
    return <div className="p-8">Loading...</div>;
  }

  if (!post) {
    return <div className="p-8">Post not found</div>;
  }

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Post Details</h1>
        <Button variant="outline" onClick={() => navigate('/posts')}>
          Back to List
        </Button>
      </div>

      <div className="space-y-6">
        <div>
          <Label>Post ID</Label>
          <Input value={post._id} disabled className="mt-1 font-mono text-xs" />
        </div>

        <div>
          <Label>User ID</Label>
          <Input value={post.userId} disabled className="mt-1" />
        </div>

        <div>
          <Label>Chat ID</Label>
          <Input value={post.chatId} disabled className="mt-1" />
        </div>

        <div>
          <Label>Keywords</Label>
          <Input value={post.keywords} disabled className="mt-1" />
        </div>

        <div>
          <Label>Status</Label>
          <Input value={post.status} disabled className="mt-1" />
        </div>

        <div>
          <Label>Generated Content</Label>
          <div className="mt-2 space-y-4">
            {post.generatedContent.map((content, index) => (
              <div key={index} className="rounded-md border p-4">
                <h3 className="font-semibold">{content.title}</h3>
                <p className="mt-2 text-sm text-gray-600">{content.content}</p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <Label>Created At</Label>
          <Input
            value={new Date(post.createdAt).toLocaleString()}
            disabled
            className="mt-1"
          />
        </div>
      </div>
    </div>
  );
}
