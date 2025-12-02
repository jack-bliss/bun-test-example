import React from "react";

export const MyComponent: React.FC<{ size: number }> = ({ size }) => {
  return (
    <div>
      {[...new Array(size)].map((_, i) => (
        <div key={i}>
          {[...new Array(size)].map((_, j) => (
            <div key={j}>
              Hello, world! {i}-{j}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};
