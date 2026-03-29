import type { ActionFunctionArgs, MetaFunction } from "@remix-run/node";
import { Form, useActionData, useNavigation } from "@remix-run/react";

import { countUniqueSubarrayPairs } from "~/utils/countUniqueSubarrayPairs";

export const meta: MetaFunction = () => {
  return [
    { title: "Count Unique Subarray Pairs | Remix Dashboard" },
    {
      name: "description",
      content:
        "Count unique pairs of non-overlapping subarrays with the same sum.",
    },
  ];
};

type ActionData =
  | { result: string; error?: never }
  | { error: string; result?: never };

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const nRaw = formData.get("n");
  const arrayRaw = formData.get("array");

  if (typeof nRaw !== "string" || typeof arrayRaw !== "string") {
    return Response.json(
      { error: "Missing required fields." },
      { status: 400 }
    );
  }

  const n = parseInt(nRaw.trim(), 10);
  if (isNaN(n) || n < 1 || n > 1_000_000) {
    return Response.json(
      { error: "N must be an integer between 1 and 1,000,000." },
      { status: 400 }
    );
  }

  const tokens = arrayRaw.trim().split(/\s+/);
  if (tokens.length !== n) {
    return Response.json(
      {
        error: `Expected ${n} space-separated integers but got ${tokens.length}.`,
      },
      { status: 400 }
    );
  }

  const a: number[] = [];
  for (const token of tokens) {
    const val = parseInt(token, 10);
    if (isNaN(val) || val < -1_000_000 || val > 1_000_000) {
      return Response.json(
        { error: `Invalid array value: "${token}". Values must be in [-1,000,000, 1,000,000].` },
        { status: 400 }
      );
    }
    a.push(val);
  }

  const result = countUniqueSubarrayPairs(n, a);
  return Response.json({ result: result.toString() });
}

export default function Solution() {
  const actionData = useActionData<ActionData>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  return (
    <main className="flex flex-col items-center w-full min-h-screen px-4 py-12 bg-slate-50">
      <div className="w-full max-w-2xl">
        <h1 className="mb-2 text-3xl font-semibold text-slate-900">
          Count Unique Subarray Pairs
        </h1>
        <p className="mb-8 text-slate-600">
          Count the number of unique pairs of non-overlapping subarrays that
          have the same sum.
        </p>

        <div className="p-8 bg-white shadow-md rounded-xl">
          <Form method="POST" className="space-y-6">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="n"
                className="text-sm font-medium text-slate-700"
              >
                Array size (N)
              </label>
              <input
                id="n"
                name="n"
                type="number"
                min={1}
                max={1000000}
                required
                placeholder="e.g. 4"
                className="w-full px-3 py-2 text-sm border rounded-md border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="array"
                className="text-sm font-medium text-slate-700"
              >
                Array elements (space-separated)
              </label>
              <input
                id="array"
                name="array"
                type="text"
                required
                placeholder="e.g. 1 -1 2 -2"
                className="w-full px-3 py-2 text-sm border rounded-md border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {actionData?.error && (
              <p className="p-3 text-sm rounded-md bg-rose-50 text-rose-700">
                {actionData.error}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full px-4 py-2 text-sm font-medium text-white transition-colors rounded-md bg-blue-600 hover:bg-blue-700 disabled:opacity-60"
            >
              {isSubmitting ? "Computing…" : "Compute"}
            </button>
          </Form>

          {actionData?.result !== undefined && (
            <div className="mt-6 p-4 rounded-md bg-slate-100">
              <p className="text-sm font-medium text-slate-600">Result</p>
              <p className="mt-1 text-3xl font-bold text-slate-900">
                {actionData.result}
              </p>
            </div>
          )}
        </div>

        <section className="mt-8 p-6 bg-white shadow-md rounded-xl text-sm text-slate-700 space-y-2">
          <h2 className="font-semibold text-slate-900">Problem statement</h2>
          <p>
            Given an array <em>A</em> of size <em>N</em>, count the number of
            unique pairs of non-overlapping subarrays such that both subarrays
            have the same sum.
          </p>
          <p>
            Two subarrays must not share any common index. The pair ([L1,R1],
            [L2,R2]) and ([L2,R2],[L1,R1]) are counted only once.
          </p>
          <h3 className="font-semibold text-slate-900 pt-2">Sample 1</h3>
          <pre className="bg-slate-50 rounded p-3 text-xs">
            {`Input:  4\nArray:  1 -1 2 -2\nOutput: 2`}
          </pre>
          <h3 className="font-semibold text-slate-900 pt-2">Sample 2</h3>
          <pre className="bg-slate-50 rounded p-3 text-xs">
            {`Input:  3\nArray:  1 2 3\nOutput: 1`}
          </pre>
        </section>
      </div>
    </main>
  );
}
