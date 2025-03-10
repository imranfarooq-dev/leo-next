import { FunctionComponent } from "react";
import classNames from "classnames";
import packageJson from "../../../../package.json";

export const VersionDisplay: FunctionComponent = () => {
  return (
    <div className={classNames("mt-auto px-3 py-1 text-center")}>
      <span className={classNames("text-xs text-muted")}>
        Leo v{packageJson.version}
      </span>
    </div>
  );
};
