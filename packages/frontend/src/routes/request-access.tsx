import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/request-access")({
  component: RequestAccess,
});

function RequestAccess() {
  return (
    <div className="flex justify-center font-ubuntu">
      <div className="mt-25 mb-15 w-full max-w-150 rounded-xl bg-white p-10">
        <h1 className="text-center text-[55px] font-bold text-black">
          Request Access
        </h1>

        <div className="mx-auto mt-5 mb-6 h-0.75 w-51.25 bg-[#117889]" />

        <form
          className="flex flex-col gap-3"
          // TODO: send the access request.
          onSubmit={(event) => event.preventDefault()}
        >
          <div>
            <span className="mb-1 block text-[25px] font-medium text-gray-800">
              Requesting as
            </span>
            <div className="mb-6 flex items-center gap-6 rounded-md border border-[#c9c9c9] bg-neutral-100 px-6 py-5">
              <div
                aria-hidden="true"
                className="size-16 flex-none rounded-full bg-[#117889] "
              />
              <div>
                <p className="mb-1 text-[1em] font-bold">[Placeholder Name]</p>
                <p className="break-all text-[1em] text-neutral-500">
                  [Placeholder Email]
                </p>
              </div>
            </div>
          </div>

          <div>
            <p className="mb-1 block text-[25px] font-medium text-gray-800">
              Role <span className="text-red-500">*</span>
            </p>
            <select
              required
              defaultValue="Staff"
              className="h-13 w-full rounded-md border cursor-pointer border-gray-300 bg-white px-2 py-2 text-[18px] text-gray-500"
            >
              <option value="Staff">Staff</option>
              <option value="Member">Member</option>
              <option value="Non-Member">Non-Member</option>
            </select>
          </div>

          <button
            type="submit"
            className="mt-3 w-full rounded-xl bg-[#117889] cursor-pointer py-2 text-[25px] font-medium text-white shadow-md transition hover:bg-[#0e6573]"
          >
            Send Request
          </button>
        </form>

        <div className="mt-8 text-center">
          <Link
            to="/sign-in"
            className="text-[18px] text-[#117889] underline hover:text-black"
          >
            Cancel
          </Link>
        </div>
      </div>
    </div>
  );
}
