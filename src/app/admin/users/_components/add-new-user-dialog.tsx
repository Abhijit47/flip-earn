import { authClient } from '@/lib/auth-client';
import { faker } from '@faker-js/faker';
import { IconPlus, IconRefresh } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import {
  Controller,
  SubmitErrorHandler,
  SubmitHandler,
  useForm,
} from 'react-hook-form';
import { toast } from 'sonner';

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group';

import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useState, useTransition } from 'react';
import { cacheTaClearUsers } from '../actions';
import { CreateUserData } from './users-data-table';

export default function AddNewUserDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const form = useForm<CreateUserData>({
    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
    mode: 'onChange',
  });

  const router = useRouter();

  function generateRandomPassword() {
    return faker.internet.password({ length: 8 });
  }

  function generateRandomName() {
    return faker.person.fullName();
  }

  function generateRandomEmail() {
    return faker.internet.email();
  }

  const onError: SubmitErrorHandler<CreateUserData> = (errors) => {
    // console.log('Form errors:', errors);
    Object.values(errors).forEach((error) => {
      // console.error('Validation error:', error.message);
      toast.error(`Error in ${error.message}`, {
        description: 'Please check the form fields and try again.',
        duration: 4000,
      });
    });
  };

  const onSubmit: SubmitHandler<CreateUserData> = (values) => {
    // console.log('Form data submitted:', values);
    startTransition(async () => {
      const { data, error } = await authClient.signUp.email({
        name: values.name,
        email: values.email,
        password: values.password,
      });
      if (error) {
        console.error('Error creating user:', error);
        toast.error('Error creating user', {
          description: error.message,
          duration: 4000,
        });
      } else {
        // console.log('User created successfully:', data);
        toast.success('User created successfully', {
          description: `User ${data.user?.email} has been created.`,
          duration: 4000,
        });
        router.refresh();
        setIsOpen(false);
        await cacheTaClearUsers();
        form.reset();
      }
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant='outline' size='sm'>
          <IconPlus />
          <span className='hidden lg:inline'>Add a new user</span>
        </Button>
      </DialogTrigger>
      <DialogContent className='sm:max-w-106.25'>
        <DialogHeader>
          <DialogTitle>Add a new user</DialogTitle>
          <DialogDescription>
            Fill in the form below to add a new user to the database.
          </DialogDescription>
        </DialogHeader>
        <form
          className={'space-y-4'}
          onSubmit={form.handleSubmit(onSubmit, onError)}>
          <FieldGroup className={'gap-4'}>
            <Controller
              name='name'
              control={form.control}
              render={({ field, fieldState }) => (
                <Field
                  data-invalid={fieldState.invalid}
                  aria-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor='name'>Name</FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      id='name'
                      placeholder='Pedro Duarte'
                      {...field}
                      aria-invalid={fieldState.invalid}
                    />
                    <InputGroupAddon align='inline-end'>
                      <Button
                        type='button'
                        variant='ghost'
                        size='icon-sm'
                        onClick={() =>
                          form.setValue('name', generateRandomName())
                        }>
                        <IconRefresh className={'size-4'} />
                        <span className='sr-only'>Generate random name</span>
                      </Button>
                    </InputGroupAddon>
                  </InputGroup>

                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name='email'
              control={form.control}
              render={({ field, fieldState }) => (
                <Field
                  data-invalid={fieldState.invalid}
                  aria-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor='email'>Email</FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      id='email'
                      placeholder='peduarte@email.com'
                      {...field}
                      aria-invalid={fieldState.invalid}
                    />
                    <InputGroupAddon align='inline-end'>
                      <Button
                        type='button'
                        variant='ghost'
                        size='icon-sm'
                        onClick={() =>
                          form.setValue('email', generateRandomEmail())
                        }>
                        <IconRefresh className={'size-4'} />
                        <span className='sr-only'>Generate random name</span>
                      </Button>
                    </InputGroupAddon>
                  </InputGroup>
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name='password'
              control={form.control}
              render={({ field, fieldState }) => (
                <Field
                  data-invalid={fieldState.invalid}
                  aria-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor='password'>Password</FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      id='password'
                      placeholder='********'
                      type='password'
                      {...field}
                      aria-invalid={fieldState.invalid}
                    />
                    <InputGroupAddon align='inline-end'>
                      <Button
                        type='button'
                        variant='ghost'
                        size='icon-sm'
                        onClick={() =>
                          form.setValue('password', generateRandomPassword())
                        }>
                        <IconRefresh className={'size-4'} />
                        <span className='sr-only'>Generate random name</span>
                      </Button>
                    </InputGroupAddon>
                  </InputGroup>
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>

          <DialogFooter>
            <DialogClose asChild>
              <Button type='button' variant='outline' disabled={isPending}>
                Cancel
              </Button>
            </DialogClose>
            <Button type='submit' disabled={isPending}>
              {isPending ? 'Creating...' : 'Create User'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
