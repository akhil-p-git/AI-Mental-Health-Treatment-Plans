import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Save } from 'lucide-react';

interface ClientNotesTabProps {
  client: any;
}

export function ClientNotesTab({ client }: ClientNotesTabProps) {
  return (
    <div className="grid grid-cols-1 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Private Notes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Textarea
              placeholder="Enter private notes here..."
              className="min-h-[200px]"
              defaultValue={client.notes || ''}
            />
            <div className="flex justify-end">
              <Button>
                <Save className="mr-2 h-4 w-4" /> Save Notes
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Case Formulation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Textarea
              placeholder="Enter case formulation..."
              className="min-h-[200px]"
            />
            <div className="flex justify-end">
              <Button variant="outline">
                <Save className="mr-2 h-4 w-4" /> Save Draft
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


