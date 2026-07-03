import rawFixtures from "../../public/fixtures.json";

export const fixtures = rawFixtures as {
  schema_version: string;
  as_of: string;
  groups: Record<string, string[]>;
  teams: Record<string, { name: string; fifa_rank: number; group: string }>;
  stages: Record<string, { count: number }>;
  venues: Array<{ city: string; stadium: string; capacity: number }>;
};
