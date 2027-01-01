import { EndpointForm } from "@/components/endpoint-form";

interface EditEndpointPageProps {
  params: Promise<{ endpointId: string }>;
}

export default async function EditEndpointPage({ params }: EditEndpointPageProps) {
  const { endpointId } = await params;
  return <EndpointForm endpointId={endpointId} />;
}
