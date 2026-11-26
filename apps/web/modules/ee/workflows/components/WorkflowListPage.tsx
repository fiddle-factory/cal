import { useAutoAnimate } from "@formkit/auto-animate/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { hasCalAIAction } from "@calcom/features/ee/workflows/lib/actionHelperFunctions";
import { getActionIcon } from "@calcom/features/ee/workflows/lib/getActionIcon";
import type { WorkflowListType } from "@calcom/features/ee/workflows/lib/types";
import { getPlaceholderAvatar } from "@calcom/lib/defaultAvatarImage";
import { useLocale } from "@calcom/lib/hooks/useLocale";
import { trpc } from "@calcom/trpc/react";
import classNames from "@calcom/ui/classNames";
import { ArrowButton } from "@calcom/ui/components/arrow-button";
import { Avatar } from "@calcom/ui/components/avatar";
import { Badge } from "@calcom/ui/components/badge";
import { Button } from "@calcom/ui/components/button";
import { ButtonGroup } from "@calcom/ui/components/buttonGroup";
import {
  Dropdown,
  DropdownItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@calcom/ui/components/dropdown";
import { Icon } from "@calcom/ui/components/icon";
import { Tooltip } from "@calcom/ui/components/tooltip";

import { DeleteDialog } from "./DeleteDialog";

/** @deprecated Use WorkflowListType from ../lib/types instead */
export type WorkflowType = WorkflowListType;

interface Props {
  workflows: WorkflowType[] | undefined;
}
export default function WorkflowListPage({ workflows }: Props) {
  const { t } = useLocale();
  const utils = trpc.useUtils();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [workflowToDeleteId, setwWorkflowToDeleteId] = useState(0);
  const [parent] = useAutoAnimate<HTMLUListElement>();
  const router = useRouter();

  const mutation = trpc.viewer.workflows.workflowOrder.useMutation({
    onError: async (err) => {
      console.error(err.message);
      await utils.viewer.workflows.filteredList.cancel();
      await utils.viewer.workflows.filteredList.invalidate();
    },
    onSettled: () => {
      utils.viewer.workflows.filteredList.invalidate();
    },
  });

  async function moveWorkflow(index: number, increment: 1 | -1) {
    const types = workflows!;

    const newList = [...types];

    const type = types[index];
    const tmp = types[index + increment];
    if (tmp) {
      newList[index] = tmp;
      newList[index + increment] = type;
    }

    await utils.viewer.appRoutingForms.forms.cancel();

    mutation.mutate({
      ids: newList?.map((type) => type.id),
    });
  }

  return (
    <>
      {workflows && workflows.length > 0 ? (
        <div className="bg-default border-subtle overflow-hidden rounded-xl border shadow-sm sm:mx-0">
          <ul className="divide-subtle static! w-full divide-y" data-testid="workflow-list" ref={parent}>
            {workflows.map((workflow, index) => {
              const firstItem = workflows[0];
              const lastItem = workflows[workflows.length - 1];
              const dataTestId = `workflow-${workflow.name.toLowerCase().replaceAll(" ", "-")}`;
              const isCalAI = hasCalAIAction(workflow.steps);
              const firstStep = workflow.steps[0];
              return (
                <li
                  key={workflow.id}
                  data-testid={dataTestId}
                  className="group flex w-full max-w-full items-center justify-between overflow-hidden">
                  {!(firstItem && firstItem.id === workflow.id) && (
                    <ArrowButton onClick={() => moveWorkflow(index, -1)} arrowDirection="up" />
                  )}
                  {!(lastItem && lastItem.id === workflow.id) && (
                    <ArrowButton onClick={() => moveWorkflow(index, 1)} arrowDirection="down" />
                  )}
                  <div className="hover:bg-cal-muted flex w-full items-center justify-between gap-4 p-4 transition-colors duration-200 sm:px-6">
                    <Link
                      href={`/workflows/${workflow.id}`}
                      className="flex min-w-0 grow cursor-pointer items-center gap-4">
                      <div
                        className={classNames(
                          "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-all duration-200 group-hover:scale-105 group-hover:shadow-sm",
                          isCalAI
                            ? "bg-brand-default text-brand border-brand-default"
                            : "bg-subtle text-emphasis border-subtle group-hover:bg-default"
                        )}
                        aria-hidden="true">
                        {isCalAI ? (
                          <Icon name="sparkles" className="h-5 w-5" />
                        ) : (
                          getActionIcon(workflow.steps, "h-5 w-5")
                        )}
                      </div>
                      <div className="min-w-0 rtl:space-x-reverse">
                        <div className="flex items-center gap-2">
                          <div
                            className={classNames(
                              "max-w-56 truncate text-sm font-semibold leading-6 md:max-w-max",
                              workflow.name ? "text-emphasis" : "text-subtle"
                            )}>
                            {workflow.name
                              ? workflow.name
                              : workflow.steps[0]
                              ? `Untitled (${`${t(`${workflow.steps[0].action.toLowerCase()}_action`)}`
                                  .charAt(0)
                                  .toUpperCase()}${`${t(
                                  `${workflow.steps[0].action.toLowerCase()}_action`
                                )}`.slice(1)})`
                              : "Untitled"}
                          </div>
                          {isCalAI && (
                            <Badge
                              variant="gray"
                              startIcon="sparkles"
                              className="bg-brand-default text-brand rounded-full">
                              {t("cal_ai_agent")}
                            </Badge>
                          )}
                          {(workflow.permissions?.readOnly ?? workflow.readOnly) && (
                            <Badge variant="gray" startIcon="lock" className="rounded-full">
                              {t("readonly")}
                            </Badge>
                          )}
                        </div>

                        <div className="text-subtle mt-0.5 flex min-w-0 flex-wrap items-center gap-x-1.5 text-xs leading-5">
                          <span className="inline-flex items-center">
                            <Icon name="clock" className="mr-1 h-3 w-3" aria-hidden="true" />
                            <span className="mr-1">{t("triggers")}</span>
                            {workflow.timeUnit && workflow.time && (
                              <span className="mr-1">
                                {t(`${workflow.timeUnit.toLowerCase()}`, { count: workflow.time })}
                              </span>
                            )}
                            <span>{t(`${workflow.trigger.toLowerCase()}_trigger`)}</span>
                          </span>
                          {firstStep && (
                            <>
                              <Icon
                                name="arrow-right"
                                className="text-muted h-3 w-3 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                                aria-hidden="true"
                              />
                              <span className="text-default inline-flex min-w-0 items-center">
                                {getActionIcon(workflow.steps, "mr-1 h-3 w-3 shrink-0")}
                                <span className="truncate first-letter:uppercase">
                                  {t(`${firstStep.action.toLowerCase()}_action`)}
                                </span>
                                {workflow.steps.length > 1 && (
                                  <span className="text-subtle ml-1">+{workflow.steps.length - 1}</span>
                                )}
                              </span>
                            </>
                          )}
                        </div>

                        <ul className="mt-2 flex flex-wrap gap-2 sm:flex-nowrap">
                          <li>
                            <Badge variant="gray" className="bg-subtle text-default border-subtle rounded-full border">
                              {/*active on all badge */}
                              {workflow.isActiveOnAll ? (
                                <div>
                                  <Icon name="link" className="mr-1.5 inline h-3 w-3" aria-hidden="true" />
                                  {workflow.isOrg ? t("active_on_all_teams") : t("active_on_all_event_types")}
                                </div>
                              ) : workflow.activeOn && workflow.activeOn.length > 0 ? (
                                //active on event types badge
                                <Tooltip
                                  content={workflow.activeOn
                                    .filter((wf) => (workflow.teamId ? wf.eventType.parentId === null : true))
                                    .map((activeOn, key) => (
                                      <p key={key}>
                                        {activeOn.eventType.title}
                                        {activeOn.eventType._count.children > 0
                                          ? ` (+${activeOn.eventType._count.children})`
                                          : ""}
                                      </p>
                                    ))}>
                                  <div>
                                    <Icon name="link" className="mr-1.5 inline h-3 w-3" aria-hidden="true" />
                                    {t("active_on_event_types", {
                                      count: workflow.activeOn.filter((wf) =>
                                        workflow.teamId ? wf.eventType.parentId === null : true
                                      ).length,
                                    })}
                                  </div>
                                </Tooltip>
                              ) : workflow.activeOnTeams && workflow.activeOnTeams.length > 0 ? (
                                //active on teams badge
                                <Tooltip
                                  content={workflow.activeOnTeams.map((activeOn, key) => (
                                    <p key={key}>{activeOn.team.name}</p>
                                  ))}>
                                  <div>
                                    <Icon name="link" className="mr-1.5 inline h-3 w-3" aria-hidden="true" />
                                    {t("active_on_teams", {
                                      count: workflow.activeOnTeams?.length,
                                    })}
                                  </div>
                                </Tooltip>
                              ) : (
                                // active on no teams or event types
                                <div>
                                  <Icon name="link" className="mr-1.5 inline h-3 w-3" aria-hidden="true" />
                                  {workflow.isOrg ? t("no_active_teams") : t("no_active_event_types")}
                                </div>
                              )}
                            </Badge>
                          </li>
                          {workflow.team?.name && (
                            <li className="block md:hidden">
                              <Badge variant="gray" className="rounded-full">
                                <>{workflow.team.name}</>
                              </Badge>
                            </li>
                          )}
                        </ul>
                      </div>
                    </Link>
                    <div>
                      <div className="hidden md:block">
                        {workflow.team?.name && (
                          <Badge className="rounded-full p-px pr-2" variant="gray">
                            <Avatar
                              alt={workflow.team?.name || ""}
                              href={
                                workflow.team?.id
                                  ? `/settings/teams/${workflow.team?.id}/profile`
                                  : "/settings/my-account/profile"
                              }
                              imageSrc={getPlaceholderAvatar(
                                workflow?.team.logo,
                                workflow.team?.name as string
                              )}
                              size="xs"
                              className="mt-[3px] inline-flex justify-center"
                            />
                            <div>{workflow.team.name}</div>
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0">
                      <div className="hidden sm:block">
                        <ButtonGroup combined>
                          <Tooltip content={t("edit") as string}>
                            <Button
                              type="button"
                              color="secondary"
                              variant="icon"
                              StartIcon="pencil"
                              disabled={
                                workflow.permissions ? !workflow.permissions?.canUpdate : workflow.readOnly
                              }
                              onClick={async () => await router.replace(`/workflows/${workflow.id}`)}
                              data-testid="edit-button"
                            />
                          </Tooltip>
                          <Tooltip content={t("delete") as string}>
                            <Button
                              onClick={() => {
                                setDeleteDialogOpen(true);
                                setwWorkflowToDeleteId(workflow.id);
                              }}
                              color="destructive"
                              variant="icon"
                              disabled={
                                workflow.permissions ? !workflow.permissions?.canDelete : workflow.readOnly
                              }
                              StartIcon="trash-2"
                              data-testid="delete-button"
                            />
                          </Tooltip>
                        </ButtonGroup>
                      </div>
                      {(workflow.permissions?.canUpdate ||
                        workflow.permissions?.canDelete ||
                        (!workflow.permissions && !workflow.readOnly)) && (
                        <div className="block sm:hidden">
                          <Dropdown>
                            <DropdownMenuTrigger asChild>
                              <Button type="button" color="minimal" variant="icon" StartIcon="ellipsis" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              {(workflow.permissions
                                ? workflow.permissions?.canUpdate
                                : !workflow.readOnly) && (
                                <DropdownMenuItem>
                                  <DropdownItem
                                    type="button"
                                    StartIcon="pencil"
                                    onClick={async () => await router.replace(`/workflows/${workflow.id}`)}>
                                    {t("edit")}
                                  </DropdownItem>
                                </DropdownMenuItem>
                              )}
                              {(workflow.permissions
                                ? workflow.permissions?.canDelete
                                : !workflow.readOnly) && (
                                <DropdownMenuItem>
                                  <DropdownItem
                                    type="button"
                                    color="destructive"
                                    StartIcon="trash-2"
                                    onClick={() => {
                                      setDeleteDialogOpen(true);
                                      setwWorkflowToDeleteId(workflow.id);
                                    }}>
                                    {t("delete")}
                                  </DropdownItem>
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </Dropdown>
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <DeleteDialog
            isOpenDialog={deleteDialogOpen}
            setIsOpenDialog={setDeleteDialogOpen}
            workflowId={workflowToDeleteId}
            additionalFunction={async () => {
              await utils.viewer.workflows.filteredList.invalidate();
            }}
          />
        </div>
      ) : (
        <></>
      )}
    </>
  );
}
