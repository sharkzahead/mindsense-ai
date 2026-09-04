import { ShieldAlert } from "lucide-react";

const Disclaimer = () => {
  return (
    <section className="border-y border-white/10 bg-white/[0.03]">
      <div className="mx-auto flex max-w-5xl gap-4 px-6 py-10">
        <div className="mt-1 shrink-0">
          <ShieldAlert className="h-6 w-6 text-amber-300" />
        </div>

        <div>
          <h2 className="font-semibold text-white">
            Important wellness disclaimer
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            This application provides educational information and emotional
            support only. It is not intended to diagnose, treat, cure, or
            prevent any mental health condition. If you are experiencing
            persistent distress or thoughts of harming yourself or others,
            please seek help from a qualified mental health professional or
            your local emergency services.
          </p>
        </div>
      </div>
    </section>
  );
};

export default Disclaimer;