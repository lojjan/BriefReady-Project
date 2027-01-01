import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MessageSquare, Send } from 'lucide-react';
import { Container } from '../ui/Container';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input, Textarea } from '../ui/Input';
import { SectionHeader } from '../ui/SectionHeader';
import { CONTACT_INFO } from '../../data/landingContent';

const contactIcons = [
  <Mail key="mail" className="h-4 w-4" aria-hidden="true" />,
  <MessageSquare key="support" className="h-4 w-4" aria-hidden="true" />,
  <Clock key="clock" className="h-4 w-4" aria-hidden="true" />,
];

interface FormState {
  name: string;
  email: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

export const ContactSection: React.FC = () => {
  const [form, setForm] = useState<FormState>({
    name: '',
    email: '',
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!form.name.trim()) {
      nextErrors.name = 'Please enter your name.';
    }
    if (!form.email.trim()) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!form.message.trim() || form.message.trim().length < 10) {
      nextErrors.message = 'Please enter a short message (at least 10 characters).';
    }
    return nextErrors;
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length === 0) {
      setSubmitted(true);
    }
  };

  const handleReset = () => {
    setForm({ name: '', email: '', message: '' });
    setErrors({});
    setSubmitted(false);
  };

  return (
    <section id="contact" className="bg-white py-20 sm:py-24 lg:py-28 scroll-mt-16">
      <Container>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Contact Information */}
          <div className="lg:col-span-5">
            <SectionHeader
              eyebrow="Contact"
              title="Get in touch with BriefReady"
              description="Have feedback or questions about this hackathon build? Reach out using the placeholder details below or send a quick note with the form."
            />

            <div className="mt-8 space-y-4">
              {CONTACT_INFO.map((item, idx) => (
                <div
                  key={item.label}
                  className="flex items-start gap-3.5 rounded-xl border border-[#ECECEC] bg-[#FAFAFA] p-4"
                >
                  <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E5E5E5] bg-white text-[#DC2626]">
                    {contactIcons[idx]}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#737373]">
                      {item.label}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#0A0A0A] break-all">
                      {item.value}
                    </p>
                    <p className="mt-0.5 text-xs text-[#737373]">{item.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <Card className="p-6 sm:p-8">
              {submitted ? (
                <div className="py-6 text-center">
                  <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#F0FDF4] text-[#16A34A]">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-[#0A0A0A]">
                    Thanks for reaching out, {form.name.trim()}.
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#525252]">
                    This contact form is a frontend-only placeholder—no backend email
                    service or database is connected yet.
                  </p>
                  <div className="mt-6">
                    <Button variant="secondary" onClick={handleReset}>
                      Send another message
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <Input
                      id="contact-name"
                      label="Full name"
                      type="text"
                      placeholder="Alex Morgan"
                      value={form.name}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, name: e.target.value }));
                        if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      error={errors.name}
                    />
                    <Input
                      id="contact-email"
                      label="Email address"
                      type="email"
                      placeholder="alex@example.com"
                      value={form.email}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, email: e.target.value }));
                        if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      error={errors.email}
                    />
                  </div>

                  <Textarea
                    id="contact-message"
                    label="Message"
                    rows={5}
                    placeholder="Tell us what you think of BriefReady or what you would like to ask."
                    value={form.message}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, message: e.target.value }));
                      if (errors.message) {
                        setErrors((prev) => ({ ...prev, message: undefined }));
                      }
                    }}
                    error={errors.message}
                  />

                  <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-[#737373]">
                      Frontend preview only · No data is transmitted.
                    </p>
                    <Button type="submit" variant="primary" size="md">
                      Send Message
                      <Send className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </form>
              )}
            </Card>
          </div>
        </div>
      </Container>
    </section>
  );
};
