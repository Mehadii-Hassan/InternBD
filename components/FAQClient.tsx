"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";

interface FAQItem {
  question: string;
  answer: string;
}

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
    <div className="space-y-4">
      {FAQS.map((faq, index) => (
        <div
          key={index}
          className="bg-card border border-input rounded-lg overflow-hidden"
        >
          <button
            onClick={() => setOpenIndex(openIndex === index ? null : index)}
            className="w-full px-6 py-4 flex items-center justify-between text-left"
            aria-expanded={openIndex === index}
          >
            <span className="font-medium text-foreground pr-4">{faq.question}</span>
            <ArrowRight
              className={`w-5 h-5 text-muted-foreground transition-transform ${openIndex === index ? "rotate-90" : ""}`}
            />
          </button>
          {openIndex === index && (
            <div className="px-6 pb-4 border-t border-border/50 animate-fade-in-up">
              <p className="text-muted-foreground text-sm leading-relaxed">{faq.answer}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}