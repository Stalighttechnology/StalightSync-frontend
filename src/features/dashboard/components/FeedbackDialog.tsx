import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";


export function FeedBackDialog({ feedBack, interviewtitle }: { feedBack: string | null, interviewtitle: string }) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline" className="!bg-white hover:!bg-[#e7e9fb] !text-[#1d243c] !border-gray-300">View</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{interviewtitle}</DialogTitle>
                    <DialogDescription>
                        {feedBack || "No feedback available"}
                    </DialogDescription>
                </DialogHeader>

            </DialogContent>
        </Dialog>
    )
}

