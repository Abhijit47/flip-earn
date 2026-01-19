import { useTransition } from 'react';
import { toast } from 'sonner';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { deleteUserById } from '../actions';

export default function DeleteUserAlertDialog({ id }: { id: string }) {
  const [isDeletePending, startTransition] = useTransition();

  function handleDelete() {
    startTransition(async () => {
      // Call server action to delete user
      const result = await deleteUserById(id);
      if (result) {
        toast.success(`User with ID ${id} deleted successfully.`);
      } else {
        toast.error(`User with ID ${id} not found.`);
      }
    });
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          size={'sm'}
          variant={'destructive'}
          className={'w-full justify-start'}>
          Delete
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete your
            account and remove your data from our servers.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeletePending}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            type='button'
            disabled={isDeletePending}
            onClick={handleDelete}>
            {isDeletePending ? 'Deleting...' : 'Yes, delete account'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
