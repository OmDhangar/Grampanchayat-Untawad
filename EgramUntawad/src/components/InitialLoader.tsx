import React, { useEffect, useState } from "react";
import Loader from "@/components/Loader";

type InitialLoaderProps = {
  component: React.ComponentType<any> | React.LazyExoticComponent<any>;
};

const InitialLoader: React.FC<InitialLoaderProps> = ({ component: Component }) => {
  const [waiting, setWaiting] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setWaiting(false), 1000);
    return () => clearTimeout(t);
  }, []);

  if (waiting) return <Loader />;
  return <Component />;
};

export default InitialLoader;
