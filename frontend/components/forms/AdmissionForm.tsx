'use client';

import { useActionState } from 'react';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import { buttonClasses } from '@/components/ui/Button';
import { telHref } from '@/lib/contact';
import { cn } from '@/lib/cn';
import { sendEnquiry } from './actions';
import { enquiryInitialState } from './enquiry-state';

type AdmissionFormProps = {
  /** Programme names from WordPress — never a hardcoded list. */
  programmes: string[];
  /** Shown if the message cannot be delivered, so the visitor still has a way to reach the college. */
  phone: string;
  /** Admission session label from WordPress settings (e.g. "2026-27"); appended to the heading when present. */
  sessionLabel?: string;
};

const labelClass = 'mb-2 block text-sm font-semibold text-ink-900';
const fieldClass =
  'h-11 w-full rounded-md border border-ink-300 bg-white px-4 text-sm text-ink-900 placeholder:text-ink-500 focus:border-primary-800 focus:outline-none focus:ring-2 focus:ring-primary-800/20';

/**
 * Admission enquiry form for /admissions/apply, styled as a "Direct Application" card.
 * Same pipeline as the Contact enquiry form (design system §5.20): validated in the browser
 * and again in WordPress, which stores the enquiry and emails the office. Admissions are offline,
 * so this collects an enquiry — it is not an online application portal.
 */
export default function AdmissionForm({ programmes, phone, sessionLabel }: AdmissionFormProps) {
  const [state, formAction, isPending] = useActionState(sendEnquiry, enquiryInitialState);
  const session = sessionLabel?.trim();
  const inquiryTitle = session ? `Online Admission Inquiry ${session}` : 'Online Admission Inquiry';
  const submitLabel = session ? `Submit Admission Inquiry ${session}` : 'Submit Admission Inquiry';

  if (state.status === 'success') {
    return (
      <div role="status" className="rounded-xl border border-ink-200 bg-ink-50 p-6 shadow-sm md:p-8">
        <CheckCircle2 aria-hidden="true" size={28} strokeWidth={1.75} className="text-success-700" />
        <h2 className="mt-4 font-serif text-xl font-bold leading-snug text-ink-900">
          Thank you — your admission inquiry has reached the college.
        </h2>
        <p className="mt-2 text-sm leading-6 text-ink-700">
          Our admission counselor will contact you about document verification, seats and fees. If your query is urgent,
          please call
          {phone ? (
            <>
              {' '}
              <a href={telHref(phone)} className="font-semibold text-primary-800 underline underline-offset-4">
                {phone}
              </a>
              .
            </>
          ) : (
            ' the college office.'
          )}
        </p>
      </div>
    );
  }

  const error = (field: string) => state.errors[field];
  const describedBy = (field: string) => (error(field) ? `${field}-error` : undefined);

  return (
    <div className="rounded-xl border border-ink-200 bg-ink-50 p-6 shadow-sm md:p-8">
      <p className="text-xs font-bold uppercase tracking-wider text-primary-800">Direct Application</p>
      <h2 className="mt-2 font-serif text-2xl font-bold leading-tight text-ink-900 md:text-3xl">{inquiryTitle}</h2>
      <p className="mt-3 max-w-2xl text-base leading-7 text-ink-600">
        Fill out the inquiry form below and our admission counselor will contact you regarding document verification,
        seats, and fees.
      </p>

      {(state.status === 'failed' || state.status === 'throttled') && (
        <p role="alert" className="mt-6 rounded-md border border-ink-200 bg-white px-4 py-3 text-sm leading-6 text-danger-700">
          {state.status === 'throttled'
            ? 'Too many inquiries have been sent from this connection. Please try again in a few minutes'
            : 'Your inquiry could not be sent'}
          {phone ? (
            <>
              , or call <a href={telHref(phone)} className="font-semibold underline underline-offset-4">{phone}</a>.
            </>
          ) : (
            '.'
          )}
        </p>
      )}

      <form action={formAction} className="mt-7 grid gap-5 md:grid-cols-2" noValidate={false}>
        <div className="md:col-span-2">
          <label htmlFor="name" className={labelClass}>
            Student Full Name <span aria-hidden="true" className="text-danger-700">*</span>
            <span className="sr-only">(required)</span>
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={100}
            autoComplete="name"
            placeholder="e.g. Ramesh Kumar Verma"
            aria-invalid={error('name') ? true : undefined}
            aria-describedby={describedBy('name')}
            className={fieldClass}
          />
          {error('name') && (
            <p id="name-error" className="mt-1.5 text-sm text-danger-700">
              {error('name')}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="phone" className={labelClass}>
            Mobile Number <span aria-hidden="true" className="text-danger-700">*</span>
            <span className="sr-only">(required)</span>
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            required
            inputMode="numeric"
            pattern="[6-9][0-9]{9}"
            placeholder="10-digit mobile number"
            autoComplete="tel-national"
            title="Enter a 10-digit Indian mobile number"
            aria-invalid={error('phone') ? true : undefined}
            aria-describedby={describedBy('phone')}
            className={fieldClass}
          />
          {error('phone') && (
            <p id="phone-error" className="mt-1.5 text-sm text-danger-700">
              {error('phone')}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="email" className={labelClass}>
            Email Address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="student@example.com"
            aria-invalid={error('email') ? true : undefined}
            aria-describedby={describedBy('email')}
            className={fieldClass}
          />
          {error('email') && (
            <p id="email-error" className="mt-1.5 text-sm text-danger-700">
              {error('email')}
            </p>
          )}
        </div>

        <div className="min-w-0 md:col-span-2">
          <label htmlFor="programme" className={labelClass}>
            Select Program of Interest <span aria-hidden="true" className="text-danger-700">*</span>
            <span className="sr-only">(required)</span>
          </label>
          {/* min-w-0: a <select> contributes its longest option to min-content width, which
              would otherwise stop the grid column shrinking and widen the page on mobile. */}
          <select id="programme" name="programme" required defaultValue="" className={cn(fieldClass, 'min-w-0')}>
            <option value="" disabled>
              -- Choose Academic Program --
            </option>
            {programmes.map((programme) => (
              <option key={programme} value={programme}>
                {programme}
              </option>
            ))}
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="percentage" className={labelClass}>
            Previous Percentage / Qualifying Marks
          </label>
          <input
            id="percentage"
            name="percentage"
            type="text"
            maxLength={60}
            placeholder="e.g. 76.5% in 12th Board / Graduation"
            aria-invalid={error('percentage') ? true : undefined}
            aria-describedby={describedBy('percentage')}
            className={fieldClass}
          />
          {error('percentage') && (
            <p id="percentage-error" className="mt-1.5 text-sm text-danger-700">
              {error('percentage')}
            </p>
          )}
        </div>

        <div className="md:col-span-2">
          <label htmlFor="message" className={labelClass}>
            Any Specific Query / Subject Combinations
          </label>
          <textarea
            id="message"
            name="message"
            rows={4}
            maxLength={1000}
            placeholder="Ask about hostel, fee installments, or subject preferences…"
            aria-invalid={error('message') ? true : undefined}
            aria-describedby={describedBy('message')}
            className={cn(fieldClass, 'min-h-28 py-3')}
          />
          {error('message') && (
            <p id="message-error" className="mt-1.5 text-sm text-danger-700">
              {error('message')}
            </p>
          )}
        </div>

        {/* Honeypot: hidden from people, tempting to bots. */}
        <div aria-hidden="true" className="hidden">
          <label htmlFor="website">Website</label>
          <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <div className="md:col-span-2">
          {/* whitespace-normal + h-auto: the button label is long, and buttonClasses sets
              whitespace-nowrap, which would hold the page wider than 360 px on small phones. */}
          <button
            type="submit"
            disabled={isPending}
            className={buttonClasses('primary', 'lg', 'h-auto min-h-12 w-full whitespace-normal py-3 text-center')}
          >
            {isPending ? (
              <Loader2 aria-hidden="true" size={18} strokeWidth={2} className="motion-safe:animate-spin" />
            ) : (
              <Send aria-hidden="true" size={18} strokeWidth={2} />
            )}
            {isPending ? 'Sending…' : submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}
