// The crew's shared board: an elf posts what it needs ("hold my ladder"), a free elf takes it.
export const requests = [];

export function postRequest(kind, from) {
  if (requests.some((request) => request.kind === kind && request.from === from)) return;
  requests.push({ kind, from, takenBy: null });
}
export function closeRequestsFrom(elf) {
  for (let index = requests.length - 1; index >= 0; index--) {
    if (requests[index].from !== elf) continue;
    const helper = requests[index].takenBy;
    if (helper) helper.request = null;
    requests.splice(index, 1);
  }
}
// one kind of request from this elf, done with (its others stay open)
export function closeRequest(kind, from) {
  const index = requests.findIndex((request) => request.kind === kind && request.from === from);
  if (index < 0) return;
  if (requests[index].takenBy) requests[index].takenBy.request = null;
  requests.splice(index, 1);
}
export const openRequests = (kind) => requests.filter((request) => request.kind === kind && !request.takenBy);
