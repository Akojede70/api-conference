import React, { useState } from "react";
import { Button, Modal } from "../../../components/shared";
import { Mark, PaystackIcon, MonnifyIcon } from "../../../assets/icon";
import type { PaymentModalProps } from "../../../types/exam";

interface ExamPreparingModalProps {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export const ExamPreparingModal: React.FC<ExamPreparingModalProps> = ({
  open,
  setOpen,
}) => {
  return (
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      className="w-[95%] md:w-[90%] lg:w-[45%]"
    >
      <div className="flex items-center justify-center p-6">
        <div className="p-8">
          <h2 className="text-3xl font-bold text-center mb-6">
            Preparing Exams Question
          </h2>
          <div className="space-y-4 mx-auto flex flex-col items-center justify-center">
            <div className="flex gap-[10px]">
              <Mark />
              <span>Submitting Exams details</span>
            </div>
            <div className="flex gap-[10px] items-center ml-[21px]">
              <Mark />
              <span>Arranging Exams Questions</span>
            </div>
            <div className="flex gap-[10px] items-center">
              <Mark />
              <span>Getting Exams Question</span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export const PaymentModal: React.FC<PaymentModalProps> = ({
  open,
  setOpen,
  studentSubject,
  handlePayStackPayment,
  program,
  handleMonnifyPayment,
}) => {
  const [selectedMethod, setSelectedMethod] = useState<"Paystack" | "Monnify">(
    "Paystack",
  );

  const pay = (amount: number, period: string) =>
    selectedMethod === "Paystack"
      ? handlePayStackPayment(amount, period)
      : handleMonnifyPayment(amount, period);

  return (
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      className="w-[95%] md:w-[90%] lg:w-[31%]"
    >
      <div className="flex  flex-col items-center justify-center p-6">
        <div>
          {program === "Jamb" || program === "Waec" ? (
            <div>
              <h1>
                Unlock Unlimited {program} Practice (
                {studentSubject?.join(", ")}, and More)
              </h1>
              <p className="text-xs text-gray-500 mt-[10px] mb-[30px]">
                Get full access to practice your complete {program} subject
                combination with no limits. Study at your own pace, repeat
                questions as many times as you want, and build real exam
                confidence.
              </p>
              <h2>🎯 What You Get</h2>
              <ul className="list-disc">
                <li>Unlimited practice for your selected subjects</li>
                <li>Real {program} past questions & answers</li>
                <li>Exam simulation experience</li>
                <li>Topic-based practice to strengthen weak areas</li>
                <li>Weekly Curated Mock Exam in A.I detected weak areas</li>
              </ul>
            </div>
          ) : (
            <p className="text-xl">
              Selecting any of the Payment method below will give you access to
              practice your{" "}
              {program === "Jamb"
                ? "Four"
                : program === "Waec"
                  ? "Eight"
                  : "three"}{" "}
              subjects combination ({studentSubject?.join(", ")})
            </p>
          )}
        </div>

        <h6 className="text-xl font-bold my-[30px]"> Choose Your Plan</h6>

        <div className="grid grid-cols-2 gap-3 mb-6 w-full">
          {[
            { name: "Paystack" as const, icon: PaystackIcon },
            { name: "Monnify" as const, icon: MonnifyIcon },
          ].map(({ name, icon: Icon }) => (
            <button
              key={name}
              onClick={() => setSelectedMethod(name)}
              className={`flex items-center justify-center gap-2 border rounded-xl py-3 font-medium transition-all cursor-pointer ${
                selectedMethod === name
                  ? "border-blue-600 bg-blue-50 text-blue-700"
                  : "border-gray-200 hover:border-blue-400"
              }`}
            >
              <Icon />
              <span>{name}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-[20px]">
          <Button
            onClick={() =>
              pay(
                program === "Jamb" ? 200 : program === "Waec" ? 300 : 500,
                "weekly",
              )
            }
          >
            {" "}
            Pay N
            {program === "Jamb"
              ? "200"
              : program === "Waec"
                ? "300"
                : "500"}{" "}
            for 7days Practice access
          </Button>
          <Button
            onClick={() =>
              pay(
                program === "Jamb" ? 500 : program === "Waec" ? 700 : 1200,
                "monthly",
              )
            }
          >
            {" "}
            Pay N
            {program === "Jamb"
              ? "500"
              : program === "Waec"
                ? "700"
                : "1200"}{" "}
            for 30days Practice access
          </Button>
          <Button
            onClick={() =>
              pay(
                program === "Jamb" ? 1000 : program === "Waec" ? 1200 : 3000,
                "3-Month",
              )
            }
          >
            {" "}
            Pay N
            {program === "Jamb"
              ? "1000"
              : program === "Waec"
                ? "1200"
                : "3000"}{" "}
            for 3 Months Practice access
          </Button>
          <Button
            onClick={() =>
              pay(
                program === "Jamb" ? 1500 : program === "Waec" ? 2000 : 4400,
                "5-Month",
              )
            }
          >
            {" "}
            Pay N
            {program === "Jamb"
              ? "1500"
              : program === "Waec"
                ? "2000"
                : "4400"}{" "}
            for 5 Months Practice access
          </Button>
          <Button
            onClick={() =>
              pay(
                program === "Jamb" ? 2000 : program === "Waec" ? 2500 : 6000,
                "yearly",
              )
            }
          >
            {" "}
            Pay N
            {program === "Jamb"
              ? "2000"
              : program === "Waec"
                ? "2500"
                : "6000"}{" "}
            for 12 Months Practice access
          </Button>
        </div>
      </div>
    </Modal>
  );
};
