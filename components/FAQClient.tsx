"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    question: "Is InternBD free to use?",
    answer: "Yes, completely free for students. No hidden fees, no premium tiers.",
  },
  {
    question: "Are internships verified?",
    answer: "Admin reviews every post. Community Real/Fake votes add another layer of trust.",
  },
  {
    question: "How do I apply?",
    answer: "Click 'Apply' on any listing to visit the company's application page directly.",
  },
  {
    question: "Can I save internships?",
    answer: "Yes, click the bookmark icon to save. View saved items from your dashboard.",
  },
  {
    question: "How do I report a fake listing?",
    answer: "Click the flag icon on any internship card. We review all reports within 24 hours.",
  },
  {
    question: "Can employers post for free?",
    answer: "Yes, posting is free. Featured/boost options available for additional visibility.",
  },
];

export function FAQClient() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div>
      {FAQS.map((faq, index) => (
        <div key={index} className="border-b border-border">
          <button
            onClick={() => setOpenIndex(openIndex === index ? null : index)}
            aria-expanded={openIndex === index}
            className="flex w-full items-center justify-between py-4 text-left"
          >
            <span className="pr-4 text-base font-medium text-foreground">{faq.question}</span>
            <ChevronDown
              className={`h-[18px] w-[18px] shrink-0 text-muted-foreground transition-transform duration-150 ${openIndex === index ? "rotate-180" : ""}`}
            />
          </button>
          {openIndex === index && (
            <div className="pb-4">
              <p className="leading-relaxed text-muted-foreground">{faq.answer}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
