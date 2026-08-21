import { runCypher } from "./cognodb.js";

import {
  GraphData,
  GraphNode,
  GraphRelationship,
  NodeLabel,
  RelationshipType,
} from "../../src/types.js";

type GraphRow = {
  node: {
    identity?: number;
    properties?: Record<string, unknown>;
    labels?: string[];
  };

  relationships?: Array<{
    identity?: number;
    type?: string;
    start?: number;
    end?: number;
    properties?: Record<string, unknown>;
  }>;
};

function getNodeId(node: GraphRow["node"]): string {
  const properties = node.properties ?? {};

  return String(
    properties.id ??
      node.identity ??
      ""
  );
}

function getNodeLabel(node: GraphRow["node"]): string {
  const properties = node.properties ?? {};

  return String(
    properties.name ??
      properties.title ??
      properties.id ??
      "Unknown"
  );
}

function getNodeType(
  node: GraphRow["node"]
): NodeLabel {
  const label =
    node.labels?.[0] ?? "Technology";

  return label as NodeLabel;
}

export async function getGraphExplorerData(
  filterType = "ALL",
  searchQuery = "",
  limit = 30,
  centerNodeId?: string
): Promise<GraphData> {
  const safeLimit = Math.min(
    Math.max(Number(limit) || 30, 1),
    100
  );

  const result =
    await runCypher<GraphRow>(
      `
      MATCH (n)
      WHERE
        $filterType = "ALL"
        OR $filterType IN labels(n)

      OPTIONAL MATCH (n)-[r]-(m)

      WHERE
        $searchQuery = ""
        OR toLower(
          coalesce(
            n.name,
            n.title,
            n.id,
            ""
          )
        ) CONTAINS
          toLower($searchQuery)

      RETURN
        n AS node,
        collect(
          CASE
            WHEN r IS NULL THEN NULL
            ELSE {
              identity: id(r),
              type: type(r),
              start: id(startNode(r)),
              end: id(endNode(r)),
              properties: properties(r)
            }
          END
        ) AS relationships

      LIMIT $limit
      `,
      {
        filterType,
        searchQuery:
          searchQuery.trim(),
        limit: safeLimit,
      }
    );

  const nodeMap =
    new Map<string, GraphNode>();

  const relationshipMap =
    new Map<string, GraphRelationship>();

  for (const row of result.records) {
    if (!row.node) {
      continue;
    }

    const nodeId =
      getNodeId(row.node);

    if (!nodeId) {
      continue;
    }

    const node: GraphNode = {
      id: nodeId,
      label: getNodeLabel(
        row.node
      ),
      type: getNodeType(
        row.node
      ),
      properties:
        row.node.properties ?? {},
    };

    nodeMap.set(
      nodeId,
      node
    );

    for (
      const relationship of
        row.relationships ?? []
    ) {
      if (!relationship) {
        continue;
      }

      const source =
        String(
          relationship.start ?? ""
        );

      const target =
        String(
          relationship.end ?? ""
        );

      if (!source || !target) {
        continue;
      }

      const relationshipId =
        `rel-${
          relationship.identity ??
          `${source}-${target}`
        }`;

      relationshipMap.set(
        relationshipId,
        {
          id: relationshipId,
          source,
          target,
          type: String(
            relationship.type ??
              "RELATED_TO"
          ) as RelationshipType,
        }
      );
    }
  }

  let nodes =
    Array.from(
      nodeMap.values()
    );

  let relationships =
    Array.from(
      relationshipMap.values()
    );

  if (centerNodeId) {
    const connectedIds =
      new Set<string>([
        centerNodeId,
      ]);

    for (
      const relationship of
        relationships
    ) {
      if (
        relationship.source ===
        centerNodeId
      ) {
        connectedIds.add(
          relationship.target
        );
      }

      if (
        relationship.target ===
        centerNodeId
      ) {
        connectedIds.add(
          relationship.source
        );
      }
    }

    nodes = nodes.filter(
      (node) =>
        connectedIds.has(
          node.id
        )
    );

    relationships =
      relationships.filter(
        (relationship) =>
          connectedIds.has(
            relationship.source
          ) &&
          connectedIds.has(
            relationship.target
          )
      );
  }

  return {
    nodes,
    relationships,
    stats: {
      totalNodes:
        nodes.length,
      totalRelationships:
        relationships.length,
    },
  };
}