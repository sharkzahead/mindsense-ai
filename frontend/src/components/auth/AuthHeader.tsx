interface AuthHeaderProps {
  title: string;
  subtitle: string;
}

const AuthHeader = ({ title, subtitle }: AuthHeaderProps) => {
  return (
    <div className="space-y-2 text-center">
      <h1 className="text-3xl font-bold text-white">
        {title}
      </h1>

      <p className="text-slate-400">
        {subtitle}
      </p>
    </div>
  );
};

export default AuthHeader;