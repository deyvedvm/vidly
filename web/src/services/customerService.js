import http from "./httpService";

const apiEndpoint = "/customers";

function customerUrl(id) {
  return `${apiEndpoint}/${id}`;
}

export async function getCustomers() {
  const { data } = await http.get(apiEndpoint);
  return data;
}

export async function getCustomer(customerId) {
  const { data } = await http.get(customerUrl(customerId));
  return data;
}

export async function saveCustomer({ _id, ...body }) {
  const { data } = _id
    ? await http.put(customerUrl(_id), body)
    : await http.post(apiEndpoint, body);
  return data;
}

export async function deleteCustomer(customerId) {
  await http.delete(customerUrl(customerId));
}
