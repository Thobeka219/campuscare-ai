import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'framer-motion';
import { Pencil, Plus, Power, X } from 'lucide-react';
import type { SupportService } from '../../types';
import {
  serviceFormSchema,
  toServiceInput,
  type ServiceFormValues,
} from '../../schemas/service';
import { CATEGORIES, CATEGORY_META } from '../../lib/constants';
import { cn } from '../../lib/utils';
import {
  useAllServices,
  useCreateService,
  useDeactivateService,
  useUpdateService,
} from '../../hooks/useAdmin';
import { PageHeader } from '../../components/PageHeader';
import { LoadingState } from '../../components/LoadingState';
import { ErrorState } from '../../components/ErrorState';
import { ConfirmDialog } from '../../components/ConfirmDialog';

const EMPTY_FORM: ServiceFormValues = {
  name: '',
  category: 'ACADEMIC',
  description: '',
  contactEmail: '',
  phone: '',
  location: '',
  url: '',
  hours: '',
  isActive: true,
};

interface ServiceFormPanelProps {
  editing: SupportService | null;
  onClose: () => void;
}

function ServiceFormPanel({ editing, onClose }: ServiceFormPanelProps) {
  const createService = useCreateService();
  const updateService = useUpdateService();
  const isPending = createService.isPending || updateService.isPending;
  const isError = createService.isError || updateService.isError;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceFormSchema),
    defaultValues: editing
      ? {
          name: editing.name,
          category: editing.category,
          description: editing.description,
          contactEmail: editing.contactEmail,
          phone: editing.phone,
          location: editing.location,
          url: editing.url ?? '',
          hours: editing.hours,
          isActive: editing.isActive,
        }
      : EMPTY_FORM,
  });

  const onSubmit = handleSubmit((values) => {
    const input = toServiceInput(values);
    if (editing) {
      updateService.mutate(
        { id: editing.id, input },
        { onSuccess: onClose },
      );
    } else {
      createService.mutate(input, { onSuccess: onClose });
    }
  });

  const fieldError = (message?: string) =>
    message ? (
      <p role="alert" className="mt-1.5 text-sm text-red-700">
        {message}
      </p>
    ) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="card p-6"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-navy-900">
          {editing ? `Edit service: ${editing.name}` : 'Add a new service'}
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-2 text-navy-500 hover:bg-navy-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          aria-label="Close form"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={onSubmit} noValidate className="mt-5 space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="svc-name" className="label">
              Service name
            </label>
            <input
              id="svc-name"
              type="text"
              className={cn('input', errors.name && 'input-error')}
              aria-invalid={Boolean(errors.name)}
              {...register('name')}
            />
            {fieldError(errors.name?.message)}
          </div>

          <div>
            <label htmlFor="svc-category" className="label">
              Category
            </label>
            <select
              id="svc-category"
              className={cn('input', errors.category && 'input-error')}
              aria-invalid={Boolean(errors.category)}
              {...register('category')}
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {CATEGORY_META[category].label}
                </option>
              ))}
            </select>
            {fieldError(errors.category?.message)}
          </div>
        </div>

        <div>
          <label htmlFor="svc-description" className="label">
            Description
          </label>
          <textarea
            id="svc-description"
            rows={3}
            className={cn('input resize-y', errors.description && 'input-error')}
            aria-invalid={Boolean(errors.description)}
            {...register('description')}
          />
          {fieldError(errors.description?.message)}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="svc-email" className="label">
              Contact email
            </label>
            <input
              id="svc-email"
              type="email"
              className={cn('input', errors.contactEmail && 'input-error')}
              aria-invalid={Boolean(errors.contactEmail)}
              {...register('contactEmail')}
            />
            {fieldError(errors.contactEmail?.message)}
          </div>

          <div>
            <label htmlFor="svc-phone" className="label">
              Phone
            </label>
            <input
              id="svc-phone"
              type="tel"
              className={cn('input', errors.phone && 'input-error')}
              aria-invalid={Boolean(errors.phone)}
              {...register('phone')}
            />
            {fieldError(errors.phone?.message)}
          </div>

          <div>
            <label htmlFor="svc-location" className="label">
              Location
            </label>
            <input
              id="svc-location"
              type="text"
              className={cn('input', errors.location && 'input-error')}
              aria-invalid={Boolean(errors.location)}
              {...register('location')}
            />
            {fieldError(errors.location?.message)}
          </div>

          <div>
            <label htmlFor="svc-hours" className="label">
              Operating hours
            </label>
            <input
              id="svc-hours"
              type="text"
              placeholder="e.g. Mon–Fri 08:00–16:30"
              className={cn('input', errors.hours && 'input-error')}
              aria-invalid={Boolean(errors.hours)}
              {...register('hours')}
            />
            {fieldError(errors.hours?.message)}
          </div>
        </div>

        <div>
          <label htmlFor="svc-url" className="label">
            Website URL{' '}
            <span className="font-normal text-navy-500">(optional)</span>
          </label>
          <input
            id="svc-url"
            type="url"
            placeholder="https://…"
            className={cn('input', errors.url && 'input-error')}
            aria-invalid={Boolean(errors.url)}
            {...register('url')}
          />
          {fieldError(errors.url?.message)}
        </div>

        <label className="flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            className="h-4 w-4 rounded accent-emerald-700"
            {...register('isActive')}
          />
          <span className="text-sm font-medium text-navy-800">
            Service is active and visible to students
          </span>
        </label>

        {isError && (
          <p role="alert" className="text-sm text-red-700">
            We could not save this service. Please try again.
          </p>
        )}

        <div className="flex justify-end gap-3 border-t border-navy-100 pt-5">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={isPending} className="btn-primary">
            {isPending
              ? 'Saving…'
              : editing
                ? 'Save changes'
                : 'Create service'}
          </button>
        </div>
      </form>
    </motion.div>
  );
}

export function AdminServiceManagement() {
  const servicesQuery = useAllServices();
  const deactivate = useDeactivateService();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<SupportService | null>(null);
  const [deactivating, setDeactivating] = useState<SupportService | null>(null);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (service: SupportService) => {
    setEditing(service);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditing(null);
  };

  const confirmDeactivate = () => {
    if (!deactivating) return;
    deactivate.mutate(deactivating.id, {
      onSuccess: () => setDeactivating(null),
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Service management"
        description="Add, edit and deactivate the support services that CampusCare AI recommends to students."
        actions={
          <button type="button" onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add service
          </button>
        }
      />

      <AnimatePresence>
        {formOpen && (
          <ServiceFormPanel
            key={editing?.id ?? 'create'}
            editing={editing}
            onClose={closeForm}
          />
        )}
      </AnimatePresence>

      {servicesQuery.isPending ? (
        <LoadingState label="Loading services…" />
      ) : servicesQuery.isError ? (
        <ErrorState onRetry={() => servicesQuery.refetch()} />
      ) : (
        <div className="card overflow-x-auto">
          <table className="min-w-full divide-y divide-navy-100 text-sm">
            <caption className="sr-only">
              All support services, including inactive ones
            </caption>
            <thead>
              <tr className="text-left text-xs font-semibold uppercase tracking-wide text-navy-500">
                <th scope="col" className="px-5 py-3.5">
                  Service
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Category
                </th>
                <th scope="col" className="hidden px-5 py-3.5 md:table-cell">
                  Contact
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Status
                </th>
                <th scope="col" className="px-5 py-3.5">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-100">
              {servicesQuery.data.map((service) => (
                <tr
                  key={service.id}
                  className={cn(!service.isActive && 'opacity-60')}
                >
                  <td className="px-5 py-4">
                    <p className="font-semibold text-navy-900">
                      {service.name}
                    </p>
                    <p className="mt-0.5 max-w-xs text-xs leading-5 text-navy-500">
                      {service.location}
                    </p>
                  </td>
                  <td className="px-5 py-4">
                    <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800 ring-1 ring-inset ring-teal-200">
                      {CATEGORY_META[service.category].label}
                    </span>
                  </td>
                  <td className="hidden px-5 py-4 text-navy-700 md:table-cell">
                    <p>{service.phone}</p>
                    <p className="text-xs text-navy-500">
                      {service.contactEmail}
                    </p>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={cn(
                        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset',
                        service.isActive
                          ? 'bg-emerald-50 text-emerald-800 ring-emerald-200'
                          : 'bg-navy-50 text-navy-600 ring-navy-200',
                      )}
                    >
                      {service.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(service)}
                        className="rounded-lg p-2 text-navy-600 hover:bg-navy-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                        aria-label={`Edit ${service.name}`}
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </button>
                      {service.isActive && (
                        <button
                          type="button"
                          onClick={() => setDeactivating(service)}
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                          aria-label={`Deactivate ${service.name}`}
                        >
                          <Power className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deactivating)}
        title="Deactivate this service?"
        message={
          deactivating
            ? `"${deactivating.name}" will no longer be shown to students or used in recommendations. You can reactivate it later by editing the service.`
            : ''
        }
        confirmLabel="Deactivate"
        tone="danger"
        loading={deactivate.isPending}
        onConfirm={confirmDeactivate}
        onCancel={() => setDeactivating(null)}
      />
    </div>
  );
}
