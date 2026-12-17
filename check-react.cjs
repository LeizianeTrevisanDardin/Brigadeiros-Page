const path = require("path");

const reconcilerPath = require.resolve("react-reconciler");
const reactPath = require.resolve("react", {
  paths: [path.dirname(reconcilerPath)]
});

const React = require(reactPath);

console.log("Reconciler:", reconcilerPath);
console.log("React:", reactPath);
console.log("React version:", React.version);
console.log(
  "ReactCurrentOwner:",
  React.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED?.ReactCurrentOwner
);
